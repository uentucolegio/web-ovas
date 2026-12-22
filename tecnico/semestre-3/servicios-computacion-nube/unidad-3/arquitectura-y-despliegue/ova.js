/* =========================================================
   OVA «Arquitectura y despliegue en la nube» · Familia Sala de máquinas
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-arquitectura-y-despliegue-v1',
        xpMax: 170,
        descubrimientos: ['entornos', 'ci', 'capas', 'cors', 'terminal', 'plataformas'],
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
        entornos: { pregunta: 'Vas a mostrarle una función nueva al equipo antes de que la usen los clientes. ¿En qué entorno la publicas?', opciones: ['Staging', 'Producción', 'Desarrollo, en tu localhost'], bien: 'Staging es una copia de producción para revisar antes de publicar, y el equipo puede entrar.', mal: 'Busca el entorno que es igual a producción, pero sin usuarios reales.' },
        ci: { pregunta: 'Hiciste <code>git push</code> y la plataforma detectó el commit. ¿Qué hace antes de publicar?', opciones: ['Instala las dependencias y construye la app', 'Te pide subir los archivos a mano', 'Publica primero y construye después'], bien: 'Ese paso es el build. Si falla, la versión nueva no se publica.', mal: 'Mira el paso que está entre «Detección» y «Publicación».' },
        capas: { pregunta: '¿Por qué el backend del restaurante no puede ir en un hosting estático?', opciones: ['Porque es un programa que debe estar encendido para responder', 'Porque sus archivos pesan demasiado', 'Porque el hosting estático no usa HTTPS'], bien: 'El hosting estático solo entrega archivos; no ejecuta un servidor que atienda pedidos.', mal: 'Piensa en la diferencia entre entregar un archivo y ejecutar un programa.' },
        cors: { pregunta: 'El navegador bloqueó el <code>fetch</code>. ¿Dónde se arregla?', opciones: ['En el backend, que debe permitir el origen del frontend', 'En el frontend, escribiendo la URL con http', 'En la base de datos, creando otra tabla'], bien: 'El permiso lo da el backend con el encabezado <code>Access-Control-Allow-Origin</code>.', mal: 'Lee la respuesta «Con CORS»: ¿quién envía el encabezado de permiso?' },
        terminal: { pregunta: '¿De dónde saca el código la contraseña de la base de datos?', opciones: ['De la variable de entorno <code>DATABASE_URL</code>', 'Del archivo <code>index.js</code>, donde está escrita', 'Del repositorio de GitHub'], bien: 'El código solo nombra la variable; el valor se configura en el panel de la plataforma.', mal: 'Mira el primer comando: ¿qué lee <code>process.env</code>?' },
        plataformas: { pregunta: 'Tienes una API en Node.js que debe quedar encendida. ¿Cuál de estas plataformas la despliega como servidor?', opciones: ['Render', 'Netlify', 'GitHub'], bien: 'Render ejecuta servidores Node.js. Netlify se usa aquí para sitios estáticos y GitHub guarda el código.', mal: 'Voltea de nuevo las tarjetas y busca la que dice «Backend».' }
    };
    const TERMINALES = {
        terminal: {
            prompt: '~/mi-api$ ',
            sesion: [
                ['grep -n "DATABASE_URL" index.js', '4: const db = new Pool({ connectionString: process.env.DATABASE_URL });'],
                ['git grep -n "postgres://"', '(sin resultados: no hay contraseñas en el repositorio)'],
                ['echo $DATABASE_URL', 'postgres://usuario:••••••@servidor.neon.tech/neondb'],
                ['curl https://mi-api.onrender.com/api/saludo', '{"mensaje":"¡Hola desde la nube!"}']
            ],
            fin: '# Salida de ejemplo: el valor real se configura en el panel «Environment» de la plataforma.'
        }
    };
    const FICHAS = {
        capas: {
            frontend: { icono: 'monitor', capa: 'Hosting estático · Vercel, Netlify, S3', nombre: 'Frontend', texto: 'Son archivos (HTML, CSS, JS) que se ejecutan en el navegador. Un hosting estático los entrega barato y rapidísimo.' },
            backend: { icono: 'server', capa: 'PaaS de cómputo · Render, Railway', nombre: 'Backend', texto: 'Es un programa que corre todo el tiempo esperando peticiones, así que necesita un servicio que lo mantenga encendido.' },
            datos: { icono: 'database', capa: 'Base gestionada · Neon, RDS', nombre: 'Base de datos', texto: 'Guarda la información de forma persistente. Una base gestionada te evita administrar el motor a mano.' }
        }
    };
    const ORDENAR = {
        m3: [ ['laptop', 'Código local'], ['arrow-up', 'git push'], ['scan-search', 'Detección'], ['hammer', 'Build'], ['globe', 'Publicación'] ]
    };
    const VIAJE_EXTRA = {};
    const ELEGIR_EXTRA = {};

    // Capas: se resalta la capa elegida
    ELEGIR_EXTRA.capas = k => $$('[data-capa-app]').forEach(c => c.classList.toggle('activa', c.dataset.capaApp === k));

    // CORS: el mismo fetch con y sin permiso
    const corsVistos = new Set();
    function cors(b) {
        const si = b.dataset.cors === 'si', con = $('[data-cors-consola]'), f = $('[data-cors-flecha]');
        $$('[data-cors]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        f.classList.toggle('ok', si); f.classList.toggle('mal', !si);
        con.innerHTML = '<span class="prompt">&gt; fetch("https://mi-api.onrender.com/api/productos")</span>' + (si
            ? '<span class="salida">200 OK · Access-Control-Allow-Origin: https://mi-app.vercel.app</span><span class="salida">[ { "id": 1, "nombre": "Camiseta" }, … ]</span>'
            : '<span class="salida error">Access to fetch from origin \'https://mi-app.vercel.app\' has been blocked by CORS policy: No \'Access-Control-Allow-Origin\' header is present.</span>');
        if (si) latido(con); else sacudir(con);
        corsVistos.add(b.dataset.cors);
        if (corsVistos.size === 2) comprobar('cors', b);
    }

    /* =====================================================
       EVALUACIÓN: cada pregunta dice qué objetivo de ova.json mide.
       La respuesta correcta va primero; el motor mezcla las opciones.
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Qué significa «desplegar» (deploy) una aplicación?', opciones: ['Ponerla a correr en un servidor accesible desde internet, de forma permanente y con URL pública', 'Escribir el código en el editor', 'Ejecutarla solo en localhost', 'Diseñar la interfaz'], correcta: 0, bien: 'Exacto: permanente, accesible y con URL pública.', mal: 'Vuelve a «De localhost a producción».', objetivo: 'o2' },
        { pregunta: '¿Por qué conviene separar el entorno de desarrollo del de producción?', opciones: ['Para que los experimentos a medio terminar no afecten a los usuarios reales', 'Para gastar más dinero', 'Porque lo exige el navegador', 'No es necesario separarlos'], correcta: 0, bien: 'Correcto: en producción un error sí tiene consecuencias.', mal: 'Voltea de nuevo la tarjeta «Producción».', objetivo: 'o1' },
        { pregunta: 'El frontend (HTML/CSS/JS) se despliega normalmente en:', opciones: ['Un hosting estático (Vercel, Netlify, S3)', 'Una base de datos', 'Una función serverless con estado', 'Un balanceador de carga'], correcta: 0, bien: 'Así es: barato y rapidísimo.', mal: 'Toca la capa «Frontend» en «Cada capa en su lugar».', objetivo: 'o3' },
        { pregunta: '¿Por qué el backend necesita un servicio distinto al del frontend?', opciones: ['Porque es un programa que debe estar ejecutándose todo el tiempo esperando peticiones', 'Porque pesa menos', 'Porque no usa internet', 'Porque no tiene código'], correcta: 0, bien: 'Correcto: el frontend son archivos; el backend es un programa encendido.', mal: 'Toca la capa «Backend» y compárala con el frontend.', objetivo: 'o1' },
        { pregunta: '¿Qué es el despliegue continuo?', opciones: ['Que cada push al repositorio actualice la aplicación automáticamente', 'Desplegar una sola vez y no volver a tocar', 'Pagar mensualmente por el servidor', 'Reiniciar el computador a diario'], correcta: 0, bien: 'Exacto: push y la plataforma hace el resto.', mal: 'Recorre otra vez el viaje de un git push.', objetivo: 'o2' },
        { pregunta: '¿Dónde deben guardarse los datos sensibles (cadena de conexión, claves) al desplegar un backend?', opciones: ['En variables de entorno configuradas en la plataforma', 'Escritos directamente en el código', 'En el HTML del frontend', 'En un comentario del código'], correcta: 0, bien: 'Correcto: fuera del código y del repositorio.', mal: 'Repasa la lámina «Desplegar sin exponer secretos».', objetivo: 'o2' },
        { pregunta: 'El frontend en mi-app.vercel.app llama con fetch al backend en mi-api.onrender.com y el navegador bloquea la petición. ¿Qué falta?', opciones: ['Que el backend permita ese origen con CORS', 'Cambiar el frontend a la base de datos', 'Borrar la variable de entorno', 'Usar HTTP en vez de HTTPS'], correcta: 0, bien: 'Así es: el backend debe autorizar al frontend con CORS.', mal: 'Prueba otra vez el fetch con y sin CORS.', objetivo: 'o1' },
        { pregunta: 'Para el backend Node.js del proyecto integrador, con capa gratuita y despliegue desde GitHub, ¿qué opción tiene más sentido?', opciones: ['Render o Railway', 'Netlify, porque solo sirve archivos estáticos', 'Guardarlo en la base de datos', 'Dejarlo corriendo en tu computador'], correcta: 0, bien: 'Correcto: son PaaS pensadas para backends.', mal: 'Voltea las tarjetas de «¿Dónde lo publico?».', objetivo: 'o3' }
    ];

    ova.arrancar({
        animaciones: Object.assign({
            portada: slide => registrar(gsap.fromTo($$('.eslabon', slide), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .6, stagger: .2, ease: 'back.out(1.6)', delay: .3, clearProps: 'transform' }))
        }, {}),
        acciones: Object.assign({}, ACCIONES_COMUNES, {}),
        alClic: b => { if (clicComun(b)) return; if (b.dataset.cors) return cors(b); },
        alIniciar: () => { $$('[data-ordenar]').forEach(ordenarIniciar);  },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Tu aplicación ya puede vivir en internet!' }
        }
    });
})();
