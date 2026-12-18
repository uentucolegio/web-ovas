/* =========================================================
   OVA Conexión de aplicaciones con bases de datos · Familia Laboratorio de código
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-base-de-datos-conexion-v1',
        xpMax: 150,
        descubrimientos: ['puente', 'cadena', 'env', 'pool', 'enfoque'],
        iconoDescubrimientos: 'search',
        colores: ['#22c55e', '#fbbf24', '#16a34a', '#f59e0b', '#86efac']
    });
    const { $, $$, I, mezclar, descubrir, completarMision, registrar } = ova;

    /** Mensaje de una misión. Se detiene la animación anterior para que el texto
        nunca quede transparente cuando se responde muy rápido. */
    const retro = (id, ok, html) => {
        const r = $(`[data-retro="${id}"]`);
        gsap.killTweensOf(r);
        gsap.set(r, { clearProps: 'transform,opacity' });
        ova.retro(id, ok, html);
    };

    /* Cada componente agrega aquí lo que hace al iniciar y al pulsar un botón */
    const alInicio = [], alPulsar = [];

    /* =====================================================
       COMPONENTES
       ===================================================== */
    /** Explorar: botones [data-ver] que cambian un panel. El descubrimiento llega al ver todas las opciones. */
    function explorar(id, opciones, descubre) {
        const caja = $(`[data-explorar="${id}"]`), panel = $('[data-panel]', caja), botones = $$('[data-ver]', caja);
        const vistas = new Set();
        const pintar = b => {
            vistas.add(b.dataset.ver);
            botones.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
            panel.innerHTML = opciones[b.dataset.ver];
        };
        alPulsar.push(b => {
            if (!botones.includes(b)) return false;
            pintar(b);
            gsap.fromTo(panel, { opacity: .2, y: 8 }, { opacity: 1, y: 0, duration: .35, clearProps: 'transform,opacity' });
            if (descubre && vistas.size === botones.length) descubrir(descubre, b);
            return true;
        });
        alInicio.push(() => pintar(botones[0]));
    }

    /** Pasos: avanza una explicación con «Paso». Cada paso tiene una nota y, si hace falta, una acción.
        El descubrimiento llega en el último. */
    function pasos(id, lista, { inicio, limpiar, descubre }) {
        const caja = $(`[data-pasos="${id}"]`), nota = $('[data-pasos-nota]', caja), cuenta = $('[data-pasos-cuenta]', caja);
        const bPaso = $('[data-paso]', caja), bReinicio = $('[data-reinicio]', caja);
        let k = 0;
        const contar = () => { cuenta.textContent = `Paso ${k} de ${lista.length}`; bPaso.disabled = k === lista.length; };
        const reiniciar = () => { k = 0; nota.innerHTML = inicio; limpiar(caja); contar(); };
        alPulsar.push(b => {
            if (b === bReinicio) { reiniciar(); return true; }
            if (b !== bPaso) return false;
            const p = lista[k++];
            nota.innerHTML = p.nota;
            if (p.hacer) p.hacer(caja);
            gsap.fromTo(nota, { opacity: .2 }, { opacity: 1, duration: .35 });
            contar();
            if (k === lista.length && descubre) descubrir(descubre, b);
            return true;
        });
        alInicio.push(reiniciar);
    }

    /** Sopa de letras con pistas: toca la primera y la última letra de cada palabra (→ o ↓). */
    function sopa(id, { lado, palabras, xp, insignia, fin }) {
        const caja = $(`[data-sopa="${id}"]`), halladas = new Set();
        let letras = [], lugares = {}, inicio = null;
        /** Busca un lugar libre para la palabra. Devuelve false si no lo encuentra. */
        const ubicar = p => {
            for (let intento = 0; intento < 200; intento++) {
                const horizontal = Math.random() < .5, libre = lado - p.length + 1;
                const f = Math.floor(Math.random() * (horizontal ? lado : libre)), c = Math.floor(Math.random() * (horizontal ? libre : lado));
                const celdas = [...p].map((_, n) => f * lado + c + n * (horizontal ? 1 : lado));
                if (celdas.every((i, n) => !letras[i] || letras[i] === p[n])) {
                    celdas.forEach((i, n) => { letras[i] = p[n]; });
                    lugares[p] = celdas;
                    return true;
                }
            }
            return false;
        };
        const armar = () => {
            const deLargaACorta = palabras.map(p => p[0]).sort((a, b) => b.length - a.length);
            do { letras = Array(lado * lado).fill(''); lugares = {}; } while (!deLargaACorta.every(ubicar));
            letras = letras.map(l => l || 'ABCDEFGHIJLMNOPQRSTUVYZ'[Math.floor(Math.random() * 23)]);
        };
        alInicio.push(() => {
            armar();
            caja.innerHTML = `<div class="sopa-letras" style="--lado:${lado}">${letras.map((l, i) => `<button type="button" data-celda="${i}" aria-label="${l}, fila ${Math.floor(i / lado) + 1}, columna ${i % lado + 1}">${l}</button>`).join('')}</div>
                <ol class="sopa-pistas">${palabras.map(([p, pista]) => `<li data-palabra="${p}"><span>${pista}</span> <em>${p.length} letras</em></li>`).join('')}</ol>`;
        });
        alPulsar.push(b => {
            if (!caja.contains(b)) return false;
            const i = +b.dataset.celda;
            if (inicio === null) { inicio = i; b.classList.add('elegida'); return true; }
            const a = Math.min(inicio, i), z = Math.max(inicio, i);
            $('.elegida', caja).classList.remove('elegida');
            inicio = null;
            if (a === z) return true;
            const p = Object.keys(lugares).find(w => lugares[w][0] === a && lugares[w][w.length - 1] === z);
            if (!p) { retro(id, false, 'Ahí no está completa ninguna palabra. Toca la primera letra y luego la última.'); return true; }
            lugares[p].forEach(n => $(`[data-celda="${n}"]`, caja).classList.add('hallada'));
            const li = $(`[data-palabra="${p}"]`, caja);
            li.classList.add('hallada'); $('em', li).textContent = p;
            halladas.add(p);
            if (halladas.size === palabras.length) retro(id, true, completarMision(id, insignia, xp, b) ? fin : '¡Sopa completa! Ya habías completado esta misión.');
            else retro(id, true, `¡Encontraste ${p}! Van ${halladas.size} de ${palabras.length}.`);
            return true;
        });
    }

    /** Misión de clasificar: una tarjeta a la vez y un botón por categoría. */
    function clasificar(id, { zonas, tarjetas, xp, insignia, pista, fin }) {
        const caja = $(`[data-clasificar="${id}"]`), claves = Object.keys(zonas);
        let orden = [], k = 0;
        const pintar = () => {
            const listo = k === orden.length;
            caja.innerHTML = `<div class="clas-tarjeta" aria-live="polite">${listo ? `${I('circle-check')} Todo clasificado` : `<span>${orden[k].t}</span>`}</div>
                <p class="clas-cuenta">${Math.min(k + 1, orden.length)} de ${orden.length}</p>
                <div class="clas-zonas">${claves.map(z => `<button type="button" data-zona="${z}" ${listo ? 'disabled' : ''}>${I(zonas[z].icono)}<b>${zonas[z].nombre}</b>${zonas[z].nota ? `<small>${zonas[z].nota}</small>` : ''}<span class="clas-puntos">${orden.slice(0, k).filter(t => t.z === z).map(() => '<i></i>').join('')}</span></button>`).join('')}</div>
                ${listo ? `<button type="button" class="btn btn-suave" data-otra>${I('rotate-ccw')} Repetir</button>` : ''}`;
        };
        const empezar = () => { orden = mezclar(tarjetas); k = 0; pintar(); };
        alPulsar.push(b => {
            if (!caja.contains(b)) return false;
            if (b.dataset.otra !== undefined) { empezar(); retro(id, true, ''); return true; }
            const t = orden[k];
            if (b.dataset.zona === t.z) {
                k++;
                if (k < orden.length) retro(id, true, `${I('circle-check')} ${t.si}`);
                else retro(id, true, `${I('circle-check')} ${t.si} ${completarMision(id, insignia, xp, caja) ? fin : '¡Todo correcto! Ya habías completado esta misión.'}`);
                pintar();
                gsap.fromTo($('.clas-tarjeta', caja), { x: 40, opacity: 0 }, { x: 0, opacity: 1, duration: .35 });
            } else {
                retro(id, false, `${I('circle-help')} ${t.no || pista}`);
                gsap.fromTo($('.clas-tarjeta', caja), { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1, .3)' });
            }
            return true;
        });
        alInicio.push(empezar);
    }

    /** Misión de unir parejas: toca un término y luego su definición. */
    function parejas(id, { pares, xp, insignia, fin }) {
        const caja = $(`[data-parejas="${id}"]`), hechas = new Set();
        let elegido = null;
        alInicio.push(() => {
            const defs = mezclar(pares.map((p, n) => n));
            caja.innerHTML = `<div class="par-col">${pares.map((p, n) => `<button type="button" class="par-termino" data-t="${n}" aria-pressed="false">${p[0]}</button>`).join('')}</div>
                <div class="par-col">${defs.map(n => `<button type="button" class="par-def" data-d="${n}">${pares[n][1]}</button>`).join('')}</div>`;
        });
        alPulsar.push(b => {
            if (!caja.contains(b)) return false;
            if (b.classList.contains('hecha')) return true;
            if (b.dataset.t !== undefined) {
                $$('.par-termino', caja).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
                elegido = b;
                return true;
            }
            if (!elegido) { retro(id, false, 'Toca primero un término de la izquierda.'); return true; }
            if (elegido.dataset.t === b.dataset.d) {
                hechas.add(b.dataset.d);
                [elegido, b].forEach(x => { x.classList.add('hecha'); x.insertAdjacentHTML('beforeend', `<span class="par-num">${I('check')} ${hechas.size}</span>`); });
                elegido.setAttribute('aria-pressed', 'false');
                elegido = null;
                if (hechas.size === pares.length) retro(id, true, completarMision(id, insignia, xp, b) ? fin : '¡Todas unidas! Ya habías completado esta misión.');
                else retro(id, true, `¡Bien! ${hechas.size} de ${pares.length} parejas.`);
            } else {
                gsap.fromTo(b, { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1, .3)' });
                retro(id, false, `Esa definición no es de «${elegido.textContent}». Intenta otra vez.`);
            }
            return true;
        });
    }

    /* =====================================================
       CONTENIDO
       ===================================================== */

    /* El puente: el recorrido de una petición */
    const activar = (...ids) => caja => $$('[data-estacion]', caja).forEach(x => x.classList.toggle('activa', ids.includes(x.dataset.estacion)));
    pasos('puente', [
        { nota: 'Una persona abre el catálogo. El <b>navegador</b> le pide los productos a la aplicación.', hacer: activar('navegador') },
        { nota: 'La <b>aplicación</b> necesita los datos y prepara la consulta: <code>SELECT * FROM productos</code>.', hacer: activar('app') },
        { nota: 'El <b>driver</b> toma esa orden y la traduce al idioma de la base de datos. Aquí está el puente.', hacer: activar('driver') },
        { nota: 'El <b>servidor de base de datos</b> busca los productos y responde con las filas.', hacer: activar('bd') },
        { nota: 'Los datos regresan por el mismo camino y aparecen en pantalla. <b>Si el puente se cae, la aplicación queda vacía.</b>', hacer: activar('navegador', 'app', 'driver', 'bd') }
    ], { inicio: 'Son dos programas distintos que necesitan hablarse. Pulsa <b>Paso</b> para seguir una petición.', limpiar: activar(), descubre: 'puente' });

    /* La cadena de conexión, pieza por pieza */
    const pieza = (codigo, titulo, texto) => `${codigo}<h3>${titulo}</h3><p>${texto}</p>`;
    explorar('cadena', {
        protocolo: pieza(`<pre class="codigo cadena"><code><span class="linea"><span class="foco">mysql</span><span class="cm">://</span>root<span class="cm">:</span>secreto123<span class="cm">@<wbr></span>localhost<span class="cm">:</span>3306<span class="cm">/</span>tienda_db</span></code></pre>`, 'Protocolo', 'Dice a qué tipo de base de datos te conectas: <b>mysql</b> o <b>postgresql</b>, por ejemplo.'),
        usuario: pieza(`<pre class="codigo cadena"><code><span class="linea">mysql<span class="cm">://</span><span class="foco">root</span><span class="cm">:</span>secreto123<span class="cm">@<wbr></span>localhost<span class="cm">:</span>3306<span class="cm">/</span>tienda_db</span></code></pre>`, 'Usuario', 'La cuenta con la que entra la aplicación. Debe tener solo los permisos que necesita.'),
        clave: pieza(`<pre class="codigo cadena"><code><span class="linea">mysql<span class="cm">://</span>root<span class="cm">:</span><span class="foco">secreto123</span><span class="cm">@<wbr></span>localhost<span class="cm">:</span>3306<span class="cm">/</span>tienda_db</span></code></pre>`, 'Contraseña', 'La llave de esa cuenta. Es el dato más delicado de toda la cadena.'),
        host: pieza(`<pre class="codigo cadena"><code><span class="linea">mysql<span class="cm">://</span>root<span class="cm">:</span>secreto123<span class="cm">@<wbr></span><span class="foco">localhost</span><span class="cm">:</span>3306<span class="cm">/</span>tienda_db</span></code></pre>`, 'Host', 'El computador donde está la base de datos. <b>localhost</b> significa «en este mismo equipo».'),
        puerto: pieza(`<pre class="codigo cadena"><code><span class="linea">mysql<span class="cm">://</span>root<span class="cm">:</span>secreto123<span class="cm">@<wbr></span>localhost<span class="cm">:</span><span class="foco">3306</span><span class="cm">/</span>tienda_db</span></code></pre>`, 'Puerto', 'La puerta de entrada al servidor. MySQL usa la <b>3306</b> y PostgreSQL, la <b>5432</b>.'),
        base: pieza(`<pre class="codigo cadena"><code><span class="linea">mysql<span class="cm">://</span>root<span class="cm">:</span>secreto123<span class="cm">@<wbr></span>localhost<span class="cm">:</span>3306<span class="cm">/</span><span class="foco">tienda_db</span></span></code></pre>`, 'Base de datos', 'El nombre de la base que quieres usar. Un servidor puede tener varias.')
    }, 'cadena');

    /* El archivo .env */
    explorar('env', {
        codigo: `<div class="dos ancha-izq"><pre class="codigo"><code><span class="linea"><span class="cm">// archivo: db.js</span></span><span class="linea"><span class="kw">const</span> pool = mysql.createPool({</span><span class="linea">  host: <span class="str">'localhost'</span>,</span><span class="linea">  user: <span class="str">'root'</span>,</span><span class="linea activa">  password: <span class="str">'secreto123'</span></span><span class="linea">});</span></code></pre><div><h3>Contraseña en el código</h3><p>Funciona, pero quien vea el archivo ve la contraseña. Y el código suele compartirse.</p></div></div>`,
        github: `<div class="dos ancha-izq"><div class="consola"><div>&gt; git push</div><div class="ok">Tu código ya está en GitHub</div><div> </div><div class="mal">Alguien encontró tu contraseña</div><div class="mal">y entró a la base de datos</div></div><div><h3>Subes el proyecto a GitHub</h3><p>Si el repositorio es público, la contraseña también. Hay programas que las buscan todo el día.</p></div></div>`,
        env: `<div class="dos"><pre class="codigo"><code><span class="linea"><span class="cm"># archivo: .env (no se sube)</span></span><span class="linea">DB_USER=app_user</span><span class="linea">DB_PASSWORD=secreto123</span></code></pre><pre class="codigo"><code><span class="linea"><span class="cm">// archivo: db.js</span></span><span class="linea">password: process.env.DB_PASSWORD</span></code></pre></div><p>Los secretos viven en el archivo <b>.env</b>, que se anota en <b>.gitignore</b> para que nunca se suba. El código solo lee la variable.</p>`
    }, 'env');

    /* El pool: tres conexiones que se comparten */
    const pintarPool = (lineas, espera) => caja => {
        $('[data-pool]', caja).innerHTML = `<div class="fila-pool"><h3>Pool de 3 conexiones</h3><div>${lineas.map((l, n) => `<span class="conexion ${l ? 'ocupada' : ''}">${I(l ? 'plug-zap' : 'cable')} Conexión ${n + 1}<small>${l || 'libre'}</small></span>`).join('')}</div></div>
            <div class="fila-pool"><h3>En espera</h3><div>${espera.length ? espera.map(e => `<span class="conexion espera">${I('clock')} ${e}</span>`).join('') : '<span class="nadie">Nadie espera</span>'}</div></div>`;
    };
    pasos('pool', [
        { nota: 'Llegan Ana, Luis y Sofía. Cada petición <b>toma una conexión</b> que ya estaba abierta: no hay que crear nada.', hacer: pintarPool(['Ana', 'Luis', 'Sofía'], []) },
        { nota: 'Llega Iván y no hay conexiones libres. Su petición <b>espera</b> un momento en la fila.', hacer: pintarPool(['Ana', 'Luis', 'Sofía'], ['Iván']) },
        { nota: 'La petición de Luis termina. Su conexión <b>no se cierra</b>: vuelve al pool y la usa Iván.', hacer: pintarPool(['Ana', 'Iván', 'Sofía'], []) },
        { nota: '<b>Esa es la ventaja: reutilizar.</b> Abrir una conexión por cada visita es lento, y olvidar cerrarla desperdicia recursos del servidor.', hacer: pintarPool(['', '', ''], []) }
    ], {
        inicio: 'Una empresa no contrata a alguien nuevo por cada llamada: tiene un equipo fijo listo para contestar. El <b>pool</b> hace lo mismo con las conexiones.',
        limpiar: pintarPool(['', '', ''], []), descubre: 'pool'
    });

    /* Un pool en Node.js, por partes */
    explorar('node', {
        crear: `<div class="dos ancha-izq"><pre class="codigo"><code><span class="linea activa"><span class="kw">const</span> mysql = <span class="kw">require</span>(<span class="str">'mysql2/promise'</span>);</span><span class="linea"> </span><span class="linea activa"><span class="kw">const</span> pool = mysql.createPool({</span><span class="linea activa">  host: process.env.DB_HOST,</span><span class="linea activa">  user: process.env.DB_USER,</span><span class="linea activa">  password: process.env.DB_PASSWORD,</span><span class="linea activa">  database: <span class="str">'tienda_db'</span>,</span><span class="linea">  waitForConnections: <span class="kw">true</span>,</span><span class="linea">  connectionLimit: <span class="num">10</span></span><span class="linea">});</span></code></pre><div><h3>1. Traer y configurar</h3><p>Se trae el driver <b>mysql2</b> y se crea el pool con los datos del archivo .env.</p></div></div>`,
        limite: `<div class="dos ancha-izq"><pre class="codigo"><code><span class="linea"><span class="kw">const</span> mysql = <span class="kw">require</span>(<span class="str">'mysql2/promise'</span>);</span><span class="linea"> </span><span class="linea"><span class="kw">const</span> pool = mysql.createPool({</span><span class="linea">  host: process.env.DB_HOST,</span><span class="linea">  user: process.env.DB_USER,</span><span class="linea">  password: process.env.DB_PASSWORD,</span><span class="linea">  database: <span class="str">'tienda_db'</span>,</span><span class="linea activa">  waitForConnections: <span class="kw">true</span>,</span><span class="linea activa">  connectionLimit: <span class="num">10</span></span><span class="linea">});</span></code></pre><div><h3>2. Poner límites</h3><p>Habrá máximo <b>10 conexiones</b> al mismo tiempo. Si todas están ocupadas, la petición espera.</p></div></div>`,
        usar: `<div class="dos ancha-izq"><pre class="codigo"><code><span class="linea"><span class="cm">// en otro archivo</span></span><span class="linea"><span class="kw">const</span> pool = <span class="kw">require</span>(<span class="str">'./db'</span>);</span><span class="linea"> </span><span class="linea activa"><span class="kw">const</span> [filas] = <span class="kw">await</span> pool.execute(</span><span class="linea activa">  <span class="str">'SELECT * FROM productos'</span></span><span class="linea activa">);</span><span class="linea"> </span><span class="linea"><span class="cm">// El pool abre, presta y recibe</span></span><span class="linea"><span class="cm">// las conexiones por ti</span></span></code></pre><div><h3>3. Usarlo</h3><p><b>await</b> espera la respuesta sin bloquear la aplicación. Funciona porque mysql2 maneja <b>promesas</b>.</p></div></div>`
    });

    /* Driver nativo u ORM */
    explorar('enfoque', {
        nativo: `<div class="dos"><pre class="codigo"><code><span class="linea"><span class="kw">const</span> [filas] = <span class="kw">await</span> pool.execute(</span><span class="linea">  <span class="str">'SELECT * FROM productos'</span></span><span class="linea">);</span></code></pre><div><h3>Driver nativo</h3><p>Escribes <b>SQL directo</b> dentro de tu código.</p><ul class="lista"><li>Es rápido y tienes el control total.</li><li>Debes saber SQL.</li></ul></div></div>`,
        orm: `<div class="dos"><pre class="codigo"><code><span class="linea"><span class="kw">const</span> productos =</span><span class="linea">  <span class="kw">await</span> Producto.findAll();</span></code></pre><div><h3>ORM</h3><p>Tratas las tablas como <b>objetos de programación</b>. El ORM escribe el SQL por ti.</p><ul class="lista"><li>Es más fácil de mantener.</li><li>A veces es más lento.</li></ul></div></div>`,
        cual: `<h3>¿Por dónde empiezo?</h3><p>Empieza con <b>SQL directo</b>, usando <b>mysql2</b> o <b>pg</b>: así entiendes qué pasa con los datos.</p><p>Cuando lo domines, aprender un ORM como <b>Sequelize</b> o <b>Prisma</b> será mucho más fácil.</p>`
    }, 'enfoque');

    /* =====================================================
       MISIONES
       ===================================================== */
    sopa('m1', {
        lado: 12,
        palabras: [
            ['DRIVER', 'Traduce las órdenes al idioma de la base de datos.'],
            ['HOST', 'El computador donde está la base de datos.'],
            ['POOL', 'Grupo de conexiones abiertas que se reutilizan.'],
            ['PASSWORD', '«Contraseña», en inglés.'],
            ['DATABASE', '«Base de datos», en inglés.'],
            ['CONEXION', 'El puente entre la aplicación y los datos.'],
            ['CLIENTE', 'El programa que pide los datos.'],
            ['SERVIDOR', 'El programa que guarda y entrega los datos.']
        ],
        xp: 30, insignia: 'buscador',
        fin: '¡Sopa completa! Ya conoces las piezas de una conexión.'
    });

    clasificar('m2', {
        zonas: {
            host: { nombre: 'host', icono: 'server' }, port: { nombre: 'port', icono: 'hash' },
            user: { nombre: 'user', icono: 'user' }, password: { nombre: 'password', icono: 'lock' },
            database: { nombre: 'database', icono: 'database' }, driver: { nombre: 'driver', icono: 'languages' },
            pool: { nombre: 'pool', icono: 'refresh-cw' }, charset: { nombre: 'charset', icono: 'spell-check' }
        },
        tarjetas: [
            { t: 'Servidor donde corre la base de datos: localhost o 192.168.1.10', z: 'host', si: 'host es la dirección del servidor.' },
            { t: 'Puerta de comunicación: 3306 en MySQL, 5432 en PostgreSQL', z: 'port', si: 'port es el número de la puerta.' },
            { t: 'Cuenta con acceso a la base de datos: app_user', z: 'user', si: 'user dice quién entra.' },
            { t: 'Clave secreta para autenticarse', z: 'password', si: 'password es la llave: va en el archivo .env.' },
            { t: 'Nombre de la base que se va a usar: tienda_db', z: 'database', si: 'database elige una entre varias.' },
            { t: 'Librería que traduce órdenes al lenguaje de la base de datos', z: 'driver', si: 'Sin driver no hay conversación.' },
            { t: 'Conjunto de conexiones que se reutilizan para rendir más', z: 'pool', si: 'El pool evita abrir una conexión por visita.' },
            { t: 'Codificación de los caracteres: utf8mb4', z: 'charset', si: 'charset hace que las tildes y la ñ se guarden bien.' }
        ],
        xp: 30, insignia: 'configurador',
        pista: 'Vuelve a leer el ejemplo: ¿es una dirección, un número, un nombre o una herramienta?',
        fin: '¡Conexión configurada! Cada dato está en su lugar.'
    });

    parejas('m3', {
        pares: [
            ['MySQL', 'Usa el puerto 3306 y, en Node.js, la librería mysql2'],
            ['PostgreSQL', 'Usa el puerto 5432 y parámetros como $1 y $2'],
            ['MongoDB', 'Base de datos NoSQL con documentos tipo JSON'],
            ['Connection String', 'protocolo://usuario:contraseña@host:puerto/base'],
            ['Pool', 'Conjunto de conexiones abiertas y reutilizables'],
            ['Driver', 'Biblioteca que traduce órdenes al lenguaje de la base'],
            ['Query', 'Orden SQL que se envía al servidor'],
            ['async / await', 'Forma legible de esperar una respuesta en el código']
        ],
        xp: 40, insignia: 'conector',
        fin: '¡Ocho de ocho! Ya puedes hablar de conexiones como en un equipo de desarrollo.'
    });

    /* =====================================================
       EVALUACIÓN
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Cuál es el puerto por defecto para PostgreSQL?',
            opciones: ['3306', '5432', '80', '1521'], correcta: 1,
            bien: 'Correcto: el 3306 es de MySQL.',
            mal: 'El 3306 es de MySQL. ¿Cuál era el otro?', objetivo: 'o1' },
        { pregunta: '¿Qué componente traduce órdenes de Node.js al lenguaje de la base de datos?',
            opciones: ['El pool', 'La cadena de conexión', 'El driver', 'El host'], correcta: 2,
            bien: 'Correcto: es el traductor entre los dos.',
            mal: 'Piensa en la librería que se instala para cada pareja.', objetivo: 'o1' },
        { pregunta: 'En producción, ¿dónde se deben guardar las contraseñas?',
            opciones: ['En el código', 'En variables de entorno, como un archivo .env', 'En una tabla de la misma base de datos', 'En el README'], correcta: 1,
            bien: 'Correcto: así no terminan publicadas en GitHub.',
            mal: 'Recuerda qué pasó al subir el proyecto a GitHub.', objetivo: 'o2' },
        { pregunta: '¿Qué ventaja principal ofrece el pool de conexiones?',
            opciones: ['Seguridad extra', 'Traduce el SQL a otro idioma', 'Reutilización de conexiones', 'Cifra los datos'], correcta: 2,
            bien: 'Correcto: la conexión vuelve al pool y la usa otra petición.',
            mal: 'Recuerda qué pasó con la conexión de Luis al terminar.', objetivo: 'o1' },
        { pregunta: 'Si usas PostgreSQL en Node.js, ¿qué librería es el estándar?',
            opciones: ['mysql2', 'psycopg2', 'pg (node-postgres)', 'mysqli'], correcta: 2,
            bien: 'Correcto: pg es el driver de PostgreSQL para Node.js.',
            mal: 'psycopg2 es para Python. Busca la de Node.js.', objetivo: 'o1' },
        { pregunta: 'La estructura protocolo://usuario:contraseña@host es:',
            opciones: ['Un driver', 'Un pool', 'Una cadena de conexión', 'Una consulta SQL'], correcta: 2,
            bien: 'Correcto: reúne la dirección y la llave en una sola línea.',
            mal: 'Es la línea de texto con la dirección y la llave de la bóveda.', objetivo: 'o2' },
        { pregunta: '¿Qué característica de mysql2 facilita el código asíncrono?',
            opciones: ['Soporte para promesas', 'Que está escrita en XML', 'Que no necesita contraseña', 'Que usa el puerto 80'], correcta: 0,
            bien: 'Correcto: por eso puedes usar await.',
            mal: 'Es lo que permite escribir await antes de la consulta.', objetivo: 'o1' },
        { pregunta: '¿Qué enfoque trata las tablas como objetos de programación?',
            opciones: ['SQL directo', 'ORM', 'Driver nativo', 'Pool'], correcta: 1,
            bien: 'Correcto: el ORM escribe el SQL por ti.',
            mal: 'Es el camino que usan Sequelize y Prisma.', objetivo: 'o3' },
        { pregunta: '¿Por qué se recomienda empezar con SQL directo?',
            opciones: ['Porque es más lento', 'Porque permite entender qué pasa con los datos', 'Porque no requiere instalar nada', 'Porque es más moderno'], correcta: 1,
            bien: 'Correcto: después, aprender un ORM será más fácil.',
            mal: 'Piensa en qué aprendes al escribir tú cada consulta.', objetivo: 'o3' },
        { pregunta: '¿Qué sucede si no cierras una conexión básica, sin pool?',
            opciones: ['Se convierte en un pool', 'Se desperdician recursos del servidor', 'Se borran los datos', 'La aplicación va más rápido'], correcta: 1,
            bien: 'Correcto: queda ocupada sin que nadie la use.',
            mal: 'Es como dejar una línea telefónica descolgada.', objetivo: 'o1' }
    ];

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.portada-grid > :last-child', slide), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: 'back.out(1.6)', delay: .2, clearProps: 'transform' }))
        },
        alClic: b => { alPulsar.some(f => f(b)); },
        alIniciar: () => alInicio.forEach(f => f()),
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Excelente! Ya sabes cómo se conecta una aplicación con sus datos.' } }
    });
})();
