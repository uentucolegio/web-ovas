/* =========================================================
   OVA «Integración con bases de datos y exposición segura» · Familia Sala de máquinas
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-integracion-bd-y-exposicion-segura-v1',
        xpMax: 170,
        descubrimientos: ['handshake', 'http', 'cadena', 'terminal', 'credenciales', 'cerraduras'],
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
        handshake: { pregunta: '¿Para qué revisa el navegador el certificado del servidor?', opciones: ['Para comprobar que habla con el sitio verdadero', 'Para que la página cargue más rápido', 'Para guardar la contraseña del usuario'], bien: 'Una autoridad de confianza respalda el certificado. Si no es válido, el navegador avisa.', mal: 'Mira los pasos «Certificado» y «Verificación».' },
        http: { pregunta: 'En el wifi de la cafetería, ¿qué ve quien intercepta el formulario enviado por HTTPS?', opciones: ['Datos cifrados que no puede leer', 'El usuario, pero no la contraseña', 'El usuario y la contraseña'], bien: 'HTTPS cifra todo el formulario; con HTTP se lee completo.', mal: 'Compara los dos paquetes que aparecieron al enviar el formulario.' },
        cadena: { pregunta: '¿Qué parte convierte la cadena de conexión en un secreto?', opciones: ['Las credenciales: usuario y contraseña', 'El protocolo <code>postgresql://</code>', 'El nombre de la base <code>/neondb</code>'], bien: 'Con las credenciales cualquiera podría entrar; por eso la cadena va en una variable de entorno.', mal: '¿Cuál de las partes le permitiría a otra persona entrar?' },
        terminal: { pregunta: '¿Por qué la última petición recibió un error 400?', opciones: ['Porque el backend validó el título y estaba vacío', 'Porque la base de datos estaba apagada', 'Porque la ruta <code>/api/tareas</code> no existe'], bien: 'El código 400 avisa que los datos enviados no son válidos: la validación evitó guardarlos.', mal: 'Lee el mensaje que devolvió el backend en la última línea.' },
        credenciales: { pregunta: 'Ana inició sesión y pide sus pedidos. ¿Qué envía el frontend para demostrar que es ella?', opciones: ['El token que recibió al iniciar sesión', 'La clave de API del backend', 'La cadena de conexión'], bien: 'El token identifica a la usuaria. La clave de API y la cadena de conexión son secretos del servidor.', mal: 'Compara: ¿cuál dice «qué app soy» y cuál «qué usuario soy»?' },
        cerraduras: { pregunta: 'Configuraste CORS solo para tu frontend. ¿Alguien puede llamar a tu API desde Postman?', opciones: ['Sí, por eso también necesitas claves o tokens', 'No, CORS bloquea cualquier programa', 'No, porque Postman no usa internet'], bien: 'CORS solo lo aplican los navegadores. Quién puede usar la API lo controlan las claves y los tokens.', mal: 'CORS es una regla que aplica el navegador. ¿Postman es un navegador?' }
    };
    const TERMINALES = {
        terminal: {
            prompt: '$ ',
            sesion: [
                ['curl -X POST https://mi-api.onrender.com/api/tareas -H "Content-Type: application/json" -d \'{"titulo":"Estudiar TLS"}\'', 'HTTP 201 · {"id":1,"titulo":"Estudiar TLS"}\n[backend] INSERT INTO tareas (titulo) VALUES ($1) → 1 fila'],
                ['curl https://mi-api.onrender.com/api/tareas', 'HTTP 200 · [{"id":1,"titulo":"Estudiar TLS"}]\n[backend] SELECT * FROM tareas → 1 fila'],
                ['curl -X POST https://mi-api.onrender.com/api/tareas -d \'{"titulo":""}\'', '!HTTP 400 · {"error":"El título es obligatorio"}']
            ],
            fin: '# Salida de ejemplo: la última petición la rechaza la validación del backend.'
        }
    };
    const FICHAS = {
        cadena: {
            protocolo: { icono: 'database', capa: 'postgresql://', nombre: 'Protocolo', texto: 'Indica el motor de base de datos con el que se habla: PostgreSQL.' },
            credenciales: { icono: 'user-check', capa: 'usuario:contraseña', nombre: 'Credenciales', texto: 'El usuario y su contraseña. Es la parte que convierte toda la cadena en un secreto.' },
            host: { icono: 'server', capa: '@servidor', nombre: 'Servidor (host)', texto: 'La dirección del servidor de Neon donde vive tu base de datos.' },
            base: { icono: 'folder', capa: '/neondb', nombre: 'Nombre de la base', texto: 'Cuál de las bases de datos de ese servidor vas a usar.' },
            ssl: { icono: 'lock', capa: '?sslmode=require', nombre: 'Conexión cifrada', texto: 'Obliga a que la conexión con la base de datos viaje cifrada, igual que HTTPS.' }
        },
        credenciales: {
            clave: { icono: 'lock', capa: 'API key', nombre: 'Clave de API: «qué app soy»', texto: 'Identifica a la aplicación que consume un servicio. Tu backend la envía al llamar a una API externa y la guarda en una variable de entorno.' },
            token: { icono: 'user-check', capa: 'JWT', nombre: 'Token: «qué usuario soy»', texto: 'Identifica a un usuario que ya inició sesión. El backend lo entrega al autenticarse y el frontend lo envía en cada petición, sin reenviar la contraseña.' }
        }
    };
    const ORDENAR = {
        m3: [ ['database', 'Copiar la cadena de conexión en Neon'], ['sliders-horizontal', 'Crear DATABASE_URL en el panel del backend'], ['code-xml', 'Leer process.env.DATABASE_URL con el driver pg'], ['route', 'Crear las rutas POST y GET'], ['circle-check', 'Probar la inserción y la consulta'] ]
    };
    const VIAJE_EXTRA = {};
    const ELEGIR_EXTRA = {};

    // HTTP frente a HTTPS: el mismo formulario visto por quien intercepta
    function enviar(b) {
        const claro = 'POST /login\nusuario=ana@correo.com\nclave=MiClave123', cifrado = '17 03 03 00 4a 9f e2 7c\nb1 0d 5a 3e c8 41 f6 92\n2e 7b d0 aa 13 6f 58 c4';
        const ph = $('[data-paquete="http"]'), ps = $('[data-paquete="https"]');
        ph.textContent = claro; ps.textContent = cifrado;
        ph.classList.add('expuesto'); ps.classList.add('cifrado');
        sacudir(ph); latido(ps);
        comprobar('http', b);
    }

    // Cadena de conexión: se resalta la parte elegida
    ELEGIR_EXTRA.cadena = k => $$('.cadena-conexion [data-parte]').forEach(s => s.classList.toggle('resaltada', s.dataset.parte === k));

    // Clave frente a token: la petición cambia
    const PETICIONES = {
        clave: 'GET https://api.clima.com/v1/hoy?ciudad=Monteria\nx-api-key: ••••••••••••\n\n← la envía TU BACKEND, nunca el navegador',
        token: 'GET https://mi-api.onrender.com/api/mis-pedidos\nAuthorization: Bearer eyJhbGciOiJIUzI1NiJ9.eyJ1c3VhcmlvIjoiYW5hIn0.••••\n\n← la envía EL FRONTEND en cada petición, tras el login'
    };
    ELEGIR_EXTRA.credenciales = k => { const p = $('[data-peticion]'); p.textContent = PETICIONES[k]; latido(p); };

    /* =====================================================
       EVALUACIÓN: cada pregunta dice qué objetivo de ova.json mide.
       La respuesta correcta va primero; el motor mezcla las opciones.
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Qué es una cadena de conexión (connection string)?', opciones: ['Un texto con los datos para conectarse a la base de datos (host, puerto, usuario, contraseña)', 'El nombre de la aplicación', 'Un tipo de imagen', 'La URL del frontend'], correcta: 0, bien: 'Exacto: todo lo necesario para conectarse, incluida la contraseña.', mal: 'Vuelve a la anatomía de la cadena de conexión.', objetivo: 'o1' },
        { pregunta: '¿Qué significa «sslmode=require» al final de la cadena de conexión?', opciones: ['Que la conexión con la base de datos debe viajar cifrada', 'Que la base de datos es gratuita', 'Que se puede entrar sin contraseña', 'Que la base de datos está en Europa'], correcta: 0, bien: 'Correcto: también la conexión a la base de datos va cifrada.', mal: 'Toca la parte «sslmode» de la cadena.', objetivo: 'o1' },
        { pregunta: '¿Qué protege HTTPS?', opciones: ['La comunicación entre el navegador y el servidor, cifrándola', 'El diseño de la página', 'La velocidad de internet', 'El nombre del dominio'], correcta: 0, bien: 'Así es: lo que viaja va cifrado.', mal: 'Repite el envío del formulario por HTTP y por HTTPS.', objetivo: 'o2' },
        { pregunta: 'Desplegaste tu app en Vercel o Render. ¿Quién activa el HTTPS y renueva el certificado?', opciones: ['La plataforma, de forma gratuita y automática', 'Tú, comprándolo cada mes', 'El navegador del usuario', 'Nadie: las apps desplegadas no usan HTTPS'], correcta: 0, bien: 'Correcto: por eso tu app ya traía candado.', mal: 'Recuerda la nota junto al apretón de manos.', objetivo: 'o2' },
        { pregunta: 'Compraste mi-app.com y quieres que www.mi-app.com abra tu app de Render. ¿Qué haces?', opciones: ['Agregar el dominio en Render y crear en el DNS un registro CNAME de www hacia tu dirección onrender.com', 'Escribir el dominio en la cadena de conexión de la base de datos', 'Comprar un certificado y subirlo al repositorio de GitHub', 'Crear una clave de API con el nombre del dominio'], correcta: 0, bien: 'Exacto: el CNAME apunta el subdominio a la plataforma, y ella emite el certificado.', mal: 'Repasa los tres pasos de la lámina «Tu propio dominio».', objetivo: 'o2' },
        { pregunta: '¿Cuál es la diferencia entre una clave de API y un token JWT?', opciones: ['La clave de API identifica a una aplicación; el token JWT identifica a un usuario que inició sesión', 'Son exactamente lo mismo', 'El token es para imágenes y la clave para texto', 'Ninguno es secreto'], correcta: 0, bien: 'Exacto: «qué app soy» frente a «qué usuario soy».', mal: 'Compara las dos peticiones en «Claves y tokens».', objetivo: 'o2' },
        { pregunta: '¿Por qué el frontend nunca debe conectarse directamente a la base de datos?', opciones: ['Porque su código es visible y expondría las credenciales; solo el backend debe conectarse', 'Porque es más lento', 'Porque el navegador no tiene internet', 'No hay ningún problema en hacerlo'], correcta: 0, bien: 'Correcto: la bodega nunca da a la calle.', mal: 'Voltea la cerradura «Base de datos».', objetivo: 'o3' },
        { pregunta: '¿Dónde deben guardarse los secretos (claves, cadena de conexión) de una aplicación?', opciones: ['En variables de entorno del servidor, nunca en el código', 'En el código del frontend', 'En un comentario del HTML', 'En el nombre del archivo'], correcta: 0, bien: 'Así es: fuera del código y del repositorio.', mal: 'Voltea la cerradura «Secretos».', objetivo: 'o3' },
        { pregunta: 'Validar las entradas en el backend es importante porque…', opciones: ['nunca se debe confiar en que los datos que llegan del frontend son correctos o seguros', 'hace la app más lenta a propósito', 'el frontend ya garantiza que todo es seguro', 'no es necesario validar nada'], correcta: 0, bien: 'Exacto: el backend es la última puerta.', mal: 'Voltea la cerradura «Validación».', objetivo: 'o3' }
    ];

    ova.arrancar({
        animaciones: Object.assign({
            portada: slide => registrar(gsap.fromTo($$('.eslabon', slide), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .6, stagger: .2, ease: 'back.out(1.6)', delay: .3, clearProps: 'transform' }))
        }, {}),
        acciones: Object.assign({}, ACCIONES_COMUNES, { enviar }),
        alClic: b => { if (clicComun(b)) return;  },
        alIniciar: () => { $$('[data-ordenar]').forEach(ordenarIniciar);  },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Tu aplicación guarda datos reales y está protegida como una de verdad!' }
        }
    });
})();
