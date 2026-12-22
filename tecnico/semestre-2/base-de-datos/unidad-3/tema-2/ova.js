/* =========================================================
   OVA Construcción de endpoints API para CRUD · Familia Laboratorio de código
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-base-de-datos-endpoints-v1',
        xpMax: 150,
        descubrimientos: ['endpoint', 'urls', 'metodos', 'codigos', 'servidor'],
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
    /** Pregunta de comprobación de un descubrimiento. Al terminar de explorar aparece un botón en «fila» y,
        con él, una pregunta en el lugar de «zona». Los XP llegan al acertar; si falla, hay pista y otro intento.
        ops: [texto] es la correcta; [texto, pista] son las demás. */
    function comprobacion(id, zona, fila, { p, ops, bien }) {
        const abrir = document.createElement('button'), caja = document.createElement('div');
        let resuelta = false;
        abrir.type = 'button'; abrir.className = 'abre-pregunta'; abrir.hidden = true;
        abrir.innerHTML = `${I('circle-help')} Responde y gana 10 XP`;
        caja.className = 'panel pregunta'; caja.hidden = true; caja.setAttribute('aria-live', 'polite');
        caja.innerHTML = `<p>${p}</p><div class="opciones">${mezclar(ops).map(o => `<button type="button" data-op="${ops.indexOf(o)}">${o[0]}</button>`).join('')}</div><p class="retro"></p>`;
        fila.append(abrir); zona.after(caja);
        const ver = si => { caja.hidden = !si; zona.hidden = si; abrir.setAttribute('aria-pressed', String(si)); };
        alPulsar.push(b => {
            if (b === abrir) { ver(true); return true; }
            if (!caja.contains(b)) return false;
            if (resuelta) return true;
            const pista = ops[+b.dataset.op][1], r = $('.retro', caja);
            resuelta = !pista;
            $$('.opciones button', caja).forEach(x => x.classList.remove('mal'));
            b.classList.add(pista ? 'mal' : 'ok');
            r.className = `retro ${pista ? 'mal' : 'ok'}`;
            r.innerHTML = pista ? `${I('circle-help')} ${pista} Intenta otra vez.` : `${I('circle-check')} ${bien}`;
            if (resuelta) descubrir(id, b);
            return true;
        });
        return { mostrar: () => { abrir.hidden = false; }, cerrar: () => ver(false) };
    }

    /** Explorar: botones [data-ver] que cambian un panel. Al ver todas las opciones aparece la pregunta del descubrimiento. */
    function explorar(id, opciones, descubre, pregunta) {
        const caja = $(`[data-explorar="${id}"]`), panel = $('[data-panel]', caja), botones = $$('[data-ver]', caja);
        const vistas = new Set();
        const prueba = pregunta && comprobacion(descubre, panel, $('.opciones', caja), pregunta);
        const pintar = b => {
            if (prueba) prueba.cerrar();
            vistas.add(b.dataset.ver);
            botones.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
            panel.innerHTML = opciones[b.dataset.ver];
        };
        alPulsar.push(b => {
            if (!botones.includes(b)) return false;
            pintar(b);
            gsap.fromTo(panel, { opacity: .2, y: 8 }, { opacity: 1, y: 0, duration: .35, clearProps: 'transform,opacity' });
            if (prueba && vistas.size === botones.length) prueba.mostrar();
            return true;
        });
        alInicio.push(() => pintar(botones[0]));
    }

    /** Pasos: avanza una explicación con «Paso». Cada paso tiene una nota y, si hace falta, una acción.
        En el último aparece la pregunta del descubrimiento. */
    function pasos(id, lista, { inicio, limpiar, descubre, pregunta }) {
        const caja = $(`[data-pasos="${id}"]`), nota = $('[data-pasos-nota]', caja), cuenta = $('[data-pasos-cuenta]', caja);
        const bPaso = $('[data-paso]', caja), bReinicio = $('[data-reinicio]', caja);
        const prueba = pregunta && comprobacion(descubre, nota, $('.botones', caja), pregunta);
        let k = 0;
        const contar = () => { cuenta.textContent = `Paso ${k} de ${lista.length}`; bPaso.disabled = k === lista.length; };
        const reiniciar = () => { k = 0; if (prueba) prueba.cerrar(); nota.innerHTML = inicio; limpiar(caja); contar(); };
        alPulsar.push(b => {
            if (b === bReinicio) { reiniciar(); return true; }
            if (b !== bPaso) return false;
            const p = lista[k++];
            if (prueba) prueba.cerrar();
            nota.innerHTML = p.nota;
            if (p.hacer) p.hacer(caja);
            gsap.fromTo(nota, { opacity: .2 }, { opacity: 1, duration: .35 });
            contar();
            if (k === lista.length && prueba) prueba.mostrar();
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

    /* Qué responde cada endpoint */
    explorar('endpoint', {
        lista: `<div class="dos"><pre class="codigo"><code><span class="linea"><span class="cm">// Petición</span></span><span class="linea"><span class="kw">GET</span> /productos</span></code></pre><pre class="codigo"><code><span class="linea"><span class="cm">// Respuesta: 200 OK</span></span><span class="linea">[</span><span class="linea">  { <span class="str">"id"</span>: <span class="num">1</span>, <span class="str">"nombre"</span>: <span class="str">"Pulsera"</span> },</span><span class="linea">  { <span class="str">"id"</span>: <span class="num">2</span>, <span class="str">"nombre"</span>: <span class="str">"Sombrero vueltiao"</span> }</span><span class="linea">]</span></code></pre></div><p>Pides <b>todos</b> los productos. La API responde con una lista en formato <b>JSON</b>.</p>`,
        uno: `<div class="dos"><pre class="codigo"><code><span class="linea"><span class="cm">// Petición</span></span><span class="linea"><span class="kw">GET</span> /productos/<span class="num">2</span></span></code></pre><pre class="codigo"><code><span class="linea"><span class="cm">// Respuesta: 200 OK</span></span><span class="linea">{</span><span class="linea">  <span class="str">"id"</span>: <span class="num">2</span>,</span><span class="linea">  <span class="str">"nombre"</span>: <span class="str">"Sombrero vueltiao"</span></span><span class="linea">}</span></code></pre></div><p>Agregas el <b>id</b> al final y recibes un solo producto.</p>`,
        nada: `<div class="dos"><pre class="codigo"><code><span class="linea"><span class="cm">// Petición</span></span><span class="linea"><span class="kw">GET</span> /productos/<span class="num">99</span></span></code></pre><pre class="codigo"><code><span class="linea"><span class="cm">// Respuesta: 404 Not Found</span></span><span class="linea">{</span><span class="linea">  <span class="str">"error"</span>: <span class="str">"Producto no encontrado"</span></span><span class="linea">}</span></code></pre></div><p>Ese producto no existe. La API lo dice con claridad: <b>404</b>.</p>`
    }, 'endpoint', {
        p: 'Envías GET /productos/1. ¿Qué responde la API?',
        ops: [['El producto con id 1'], ['La lista de todos los productos', 'Para la lista se pide /productos, sin id.'], ['Un error 404', 'El 404 sale si el producto no existe, y el 1 sí está en la lista.']],
        bien: 'Correcto: el id al final pide un solo producto.'
    });

    /* URLs bien escritas: hay tres */
    const RUTAS = [
        ['/productos', true, 'En plural, en minúsculas y sin verbos.'],
        ['/getProductos', false, 'Sobra el verbo «get». La acción ya la dice el método GET.'],
        ['/productos/5', true, 'El recurso y el id del que necesitas.'],
        ['/Producto', false, 'Debe ir en plural y en minúsculas.'],
        ['/crearProducto', false, 'Sobra el verbo. Para crear se usa POST en /productos.'],
        ['/usuarios', true, 'Un nombre claro, en plural y en minúsculas.']
    ];
    let buenas = new Set();
    alInicio.push(() => {
        $('[data-urls]').innerHTML = RUTAS.map(([u], n) => `<button type="button" data-url="${n}">${u}</button>`).join('');
        $('[data-url-nota]').innerHTML = 'Toca las que creas correctas. Llevas <b>0 de 3</b>.';
    });
    alPulsar.push(b => {
        if (b.dataset.url === undefined) return false;
        const [url, bien, razon] = RUTAS[+b.dataset.url];
        b.classList.add(bien ? 'bien' : 'mal');
        if (bien) buenas.add(url);
        $('[data-url-nota]').innerHTML = `${I(bien ? 'circle-check' : 'triangle-alert')} <b>${url}</b> ${bien ? 'está bien escrita.' : 'no sigue la convención.'} ${razon} Llevas <b>${buenas.size} de 3</b>.`;
        if (buenas.size === 3) descubrir('urls', b);
        return true;
    });

    /* Cada método con su operación */
    explorar('metodos', {
        get: `<div class="dos"><pre class="codigo"><code><span class="linea"><span class="kw">GET</span> /productos</span></code></pre><pre class="codigo"><code><span class="linea"><span class="kw">SELECT</span> * <span class="kw">FROM</span> productos;</span></code></pre></div><h3>GET: leer</h3><p>Solo consulta. Puedes repetirlo las veces que quieras y nada cambia.</p>`,
        post: `<div class="dos"><pre class="codigo"><code><span class="linea"><span class="kw">POST</span> /productos</span><span class="linea">{ <span class="str">"nombre"</span>: <span class="str">"Monedero"</span>, <span class="str">"precio"</span>: <span class="num">15000</span> }</span></code></pre><pre class="codigo"><code><span class="linea"><span class="kw">INSERT</span> <span class="kw">INTO</span> productos (nombre, precio)</span><span class="linea"><span class="kw">VALUES</span> (<span class="str">'Monedero'</span>, <span class="num">15000</span>);</span></code></pre></div><h3>POST: crear</h3><p>Los datos nuevos viajan en el <b>cuerpo</b> de la petición, en JSON.</p>`,
        put: `<div class="dos"><pre class="codigo"><code><span class="linea"><span class="kw">PUT</span> /productos/<span class="num">3</span></span><span class="linea">{ <span class="str">"nombre"</span>: <span class="str">"Monedero"</span>, <span class="str">"precio"</span>: <span class="num">18000</span> }</span></code></pre><pre class="codigo"><code><span class="linea"><span class="kw">UPDATE</span> productos</span><span class="linea"><span class="kw">SET</span> nombre = <span class="str">'Monedero'</span>, precio = <span class="num">18000</span></span><span class="linea"><span class="kw">WHERE</span> id = <span class="num">3</span>;</span></code></pre></div><h3>PUT: actualizar</h3><p>La URL dice <b>cuál</b> producto y el cuerpo trae los datos con los que queda.</p>`,
        del: `<div class="dos"><pre class="codigo"><code><span class="linea"><span class="kw">DELETE</span> /productos/<span class="num">3</span></span></code></pre><pre class="codigo"><code><span class="linea"><span class="kw">DELETE</span> <span class="kw">FROM</span> productos</span><span class="linea"><span class="kw">WHERE</span> id = <span class="num">3</span>;</span></code></pre></div><h3>DELETE: eliminar</h3><p>Basta con la URL y el id. No lleva cuerpo.</p>`
    }, 'metodos', {
        p: '¿Qué petición ejecuta un UPDATE por detrás?',
        ops: [['PUT /productos/3'], ['POST /productos', 'POST crea: ejecuta un INSERT.'], ['GET /productos/3', 'GET solo lee: ejecuta un SELECT.']],
        bien: 'Correcto: PUT actualiza el producto que indica la URL.'
    });

    /* PUT o PATCH */
    explorar('parcial', {
        antes: `<pre class="codigo"><code><span class="linea">{ <span class="str">"id"</span>: <span class="num">2</span>, <span class="str">"nombre"</span>: <span class="str">"Sombrero vueltiao"</span>, <span class="str">"precio"</span>: <span class="num">85000</span>, <span class="str">"existencias"</span>: <span class="num">12</span> }</span></code></pre><h3>Así está el producto 2</h3><p>Solo quieres cambiar el <b>precio</b>. ¿Qué método usas?</p>`,
        patch: `<div class="dos"><pre class="codigo"><code><span class="linea"><span class="kw">PATCH</span> /productos/<span class="num">2</span></span><span class="linea">{ <span class="str">"precio"</span>: <span class="num">90000</span> }</span></code></pre><pre class="codigo"><code><span class="linea"><span class="cm">// Así queda</span></span><span class="linea">{</span><span class="linea">  <span class="str">"id"</span>: <span class="num">2</span>,</span><span class="linea">  <span class="str">"nombre"</span>: <span class="str">"Sombrero vueltiao"</span>,</span><span class="linea activa">  <span class="str">"precio"</span>: <span class="num">90000</span>,</span><span class="linea">  <span class="str">"existencias"</span>: <span class="num">12</span></span><span class="linea">}</span></code></pre></div><h3>PATCH cambia solo lo que envías</h3><p>Cambió el precio. El nombre y las existencias siguen iguales.</p>`,
        put: `<div class="dos"><pre class="codigo"><code><span class="linea"><span class="kw">PUT</span> /productos/<span class="num">2</span></span><span class="linea">{ <span class="str">"precio"</span>: <span class="num">90000</span> }</span></code></pre><pre class="codigo"><code><span class="linea"><span class="cm">// Así queda</span></span><span class="linea">{</span><span class="linea">  <span class="str">"id"</span>: <span class="num">2</span>,</span><span class="linea activa">  <span class="str">"nombre"</span>: <span class="kw">null</span>,</span><span class="linea">  <span class="str">"precio"</span>: <span class="num">90000</span>,</span><span class="linea activa">  <span class="str">"existencias"</span>: <span class="kw">null</span></span><span class="linea">}</span></code></pre></div><h3>PUT reemplaza el producto completo</h3><p>Como solo enviaste el precio, <b>se perdieron</b> los demás datos. Con PUT debes enviarlos todos.</p>`
    });

    /* Códigos de estado */
    const codigo = (n, nombre, clase, texto) => `<div class="estado ${clase}"><strong>${n}</strong><div><h3>${nombre}</h3><p>${texto}</p></div></div>`;
    explorar('codigos', {
        c200: codigo(200, 'OK', 'exito', 'La petición salió bien. Se usa en GET y en PUT.'),
        c201: codigo(201, 'Created', 'exito', 'Se creó un recurso nuevo. Se usa en POST.'),
        c204: codigo(204, 'No Content', 'exito', 'Salió bien y no hay nada que devolver. Es útil en DELETE.'),
        c400: codigo(400, 'Bad Request', 'cliente', 'Los datos enviados están incompletos o no son válidos. Si chocan con algo que ya existe, como un correo repetido, es más preciso el <b>409 Conflict</b>.'),
        c404: codigo(404, 'Not Found', 'cliente', 'El recurso pedido no existe en la base de datos. Si el problema es que falta iniciar sesión, se usa el <b>401</b>.'),
        c500: codigo(500, 'Internal Server Error', 'servidor', 'Algo falló dentro del servidor. La culpa no es de quien hizo la petición.')
    }, 'codigos', {
        p: 'Una app pide el producto 50, que no existe. ¿Qué código debe responder la API?',
        ops: [['404'], ['500', 'El servidor no falló: buscó y no encontró nada.'], ['200', 'La API mentiría: no salió bien.']],
        bien: 'Correcto: el recurso pedido no existe.'
    });

    /* Dentro del servidor */
    const pintarServidor = (codigoHtml, lado) => caja => {
        $('[data-codigo]', caja).innerHTML = codigoHtml;
        $('[data-lado]', caja).innerHTML = lado;
    };
    pasos('servidor', [
        { nota: '<b>1. Recibe.</b> Llega una petición POST a <b>/productos</b>. Los datos vienen en el cuerpo.', hacer: pintarServidor(`<pre class="codigo"><code><span class="linea activa">app.post(<span class="str">'/productos'</span>, <span class="kw">async</span> (req, res) =&gt; {</span><span class="linea activa">  <span class="kw">const</span> { nombre, precio } = req.body;</span><span class="linea"> </span><span class="linea">  <span class="kw">if</span> (!nombre) {</span><span class="linea">    <span class="kw">return</span> res.status(<span class="num">400</span>)</span><span class="linea">      .json({ error: <span class="str">'Falta el nombre'</span> });</span><span class="linea">  }</span><span class="linea"> </span><span class="linea">  <span class="kw">const</span> [fila] = <span class="kw">await</span> pool.execute(</span><span class="linea">    <span class="str">'INSERT INTO productos (nombre, precio) VALUES (?, ?)'</span>,</span><span class="linea">    [nombre, precio]</span><span class="linea">  );</span><span class="linea"> </span><span class="linea">  res.status(<span class="num">201</span>)</span><span class="linea">    .json({ id: fila.insertId, nombre, precio });</span><span class="linea">});</span></code></pre>`, `<pre class="codigo"><code><span class="linea"><span class="cm">// Llega la petición</span></span><span class="linea"><span class="kw">POST</span> /productos</span><span class="linea">{</span><span class="linea">  <span class="str">"nombre"</span>: <span class="str">"Monedero"</span>,</span><span class="linea">  <span class="str">"precio"</span>: <span class="num">15000</span></span><span class="linea">}</span></code></pre>`) },
        { nota: '<b>2. Revisa.</b> ¿Falta el nombre? Entonces responde <b>400</b> y no toca la base de datos.', hacer: pintarServidor(`<pre class="codigo"><code><span class="linea">app.post(<span class="str">'/productos'</span>, <span class="kw">async</span> (req, res) =&gt; {</span><span class="linea">  <span class="kw">const</span> { nombre, precio } = req.body;</span><span class="linea"> </span><span class="linea activa">  <span class="kw">if</span> (!nombre) {</span><span class="linea activa">    <span class="kw">return</span> res.status(<span class="num">400</span>)</span><span class="linea activa">      .json({ error: <span class="str">'Falta el nombre'</span> });</span><span class="linea activa">  }</span><span class="linea"> </span><span class="linea">  <span class="kw">const</span> [fila] = <span class="kw">await</span> pool.execute(</span><span class="linea">    <span class="str">'INSERT INTO productos (nombre, precio) VALUES (?, ?)'</span>,</span><span class="linea">    [nombre, precio]</span><span class="linea">  );</span><span class="linea"> </span><span class="linea">  res.status(<span class="num">201</span>)</span><span class="linea">    .json({ id: fila.insertId, nombre, precio });</span><span class="linea">});</span></code></pre>`, `<pre class="codigo"><code><span class="linea"><span class="cm">// Si faltara el nombre</span></span><span class="linea"><span class="cm">// Respuesta: 400</span></span><span class="linea">{</span><span class="linea">  <span class="str">"error"</span>: <span class="str">"Falta el nombre"</span></span><span class="linea">}</span></code></pre>`) },
        { nota: '<b>3. Guarda.</b> Si todo está bien, ejecuta el INSERT. Los signos <b>?</b> mantienen los datos aparte del SQL.', hacer: pintarServidor(`<pre class="codigo"><code><span class="linea">app.post(<span class="str">'/productos'</span>, <span class="kw">async</span> (req, res) =&gt; {</span><span class="linea">  <span class="kw">const</span> { nombre, precio } = req.body;</span><span class="linea"> </span><span class="linea">  <span class="kw">if</span> (!nombre) {</span><span class="linea">    <span class="kw">return</span> res.status(<span class="num">400</span>)</span><span class="linea">      .json({ error: <span class="str">'Falta el nombre'</span> });</span><span class="linea">  }</span><span class="linea"> </span><span class="linea activa">  <span class="kw">const</span> [fila] = <span class="kw">await</span> pool.execute(</span><span class="linea activa">    <span class="str">'INSERT INTO productos (nombre, precio) VALUES (?, ?)'</span>,</span><span class="linea activa">    [nombre, precio]</span><span class="linea activa">  );</span><span class="linea"> </span><span class="linea">  res.status(<span class="num">201</span>)</span><span class="linea">    .json({ id: fila.insertId, nombre, precio });</span><span class="linea">});</span></code></pre>`, `<div class="vacio listo"><i class="ico" data-icono="database"></i><br>Producto guardado con el id 3</div>`) },
        { nota: '<b>4. Responde.</b> Envía un <b>201</b> y el producto creado en JSON. La petición terminó.', hacer: pintarServidor(`<pre class="codigo"><code><span class="linea">app.post(<span class="str">'/productos'</span>, <span class="kw">async</span> (req, res) =&gt; {</span><span class="linea">  <span class="kw">const</span> { nombre, precio } = req.body;</span><span class="linea"> </span><span class="linea">  <span class="kw">if</span> (!nombre) {</span><span class="linea">    <span class="kw">return</span> res.status(<span class="num">400</span>)</span><span class="linea">      .json({ error: <span class="str">'Falta el nombre'</span> });</span><span class="linea">  }</span><span class="linea"> </span><span class="linea">  <span class="kw">const</span> [fila] = <span class="kw">await</span> pool.execute(</span><span class="linea">    <span class="str">'INSERT INTO productos (nombre, precio) VALUES (?, ?)'</span>,</span><span class="linea">    [nombre, precio]</span><span class="linea">  );</span><span class="linea"> </span><span class="linea activa">  res.status(<span class="num">201</span>)</span><span class="linea activa">    .json({ id: fila.insertId, nombre, precio });</span><span class="linea">});</span></code></pre>`, `<pre class="codigo"><code><span class="linea"><span class="cm">// Respuesta: 201 Created</span></span><span class="linea">{</span><span class="linea">  <span class="str">"id"</span>: <span class="num">3</span>,</span><span class="linea">  <span class="str">"nombre"</span>: <span class="str">"Monedero"</span>,</span><span class="linea">  <span class="str">"precio"</span>: <span class="num">15000</span></span><span class="linea">}</span></code></pre>`) }
    ], { inicio: 'Este código atiende las peticiones para crear productos. Pulsa <b>Paso</b>.', limpiar: pintarServidor(`<pre class="codigo"><code><span class="linea">app.post(<span class="str">'/productos'</span>, <span class="kw">async</span> (req, res) =&gt; {</span><span class="linea">  <span class="kw">const</span> { nombre, precio } = req.body;</span><span class="linea"> </span><span class="linea">  <span class="kw">if</span> (!nombre) {</span><span class="linea">    <span class="kw">return</span> res.status(<span class="num">400</span>)</span><span class="linea">      .json({ error: <span class="str">'Falta el nombre'</span> });</span><span class="linea">  }</span><span class="linea"> </span><span class="linea">  <span class="kw">const</span> [fila] = <span class="kw">await</span> pool.execute(</span><span class="linea">    <span class="str">'INSERT INTO productos (nombre, precio) VALUES (?, ?)'</span>,</span><span class="linea">    [nombre, precio]</span><span class="linea">  );</span><span class="linea"> </span><span class="linea">  res.status(<span class="num">201</span>)</span><span class="linea">    .json({ id: fila.insertId, nombre, precio });</span><span class="linea">});</span></code></pre>`, '<div class="vacio">Esperando una petición</div>'), descubre: 'servidor', pregunta: {
        p: '¿En qué momento se ejecuta el INSERT?',
        ops: [['Después de revisar los datos'], ['Apenas llega la petición', 'Antes hay un if que puede detener todo.'], ['Después de enviar el 201', 'El 201 avisa que el producto ya se guardó.']],
        bien: 'Correcto: primero revisa y solo después guarda.'
    } });

    /* =====================================================
       MISIONES
       ===================================================== */
    sopa('m1', {
        lado: 12,
        palabras: [
            ['ENDPOINT', 'URL de la API que representa un recurso.'],
            ['REQUEST', '«Petición», en inglés.'],
            ['RESPONSE', '«Respuesta», en inglés.'],
            ['STATUS', 'El código de ___ dice cómo salió todo. En inglés.'],
            ['METHOD', 'GET o POST, por ejemplo. «Método», en inglés.'],
            ['ROUTE', '«Ruta», en inglés.'],
            ['JSON', 'Formato en que viajan los datos.'],
            ['REST', 'Conjunto de convenciones para diseñar APIs.']
        ],
        xp: 30, insignia: 'buscador',
        fin: '¡Sopa completa! Ya puedes leer la documentación de una API.'
    });

    clasificar('m2', {
        zonas: {
            get: { nombre: 'GET', icono: 'search', nota: 'leer' },
            post: { nombre: 'POST', icono: 'plus', nota: 'crear o enviar' },
            put: { nombre: 'PUT', icono: 'refresh-cw', nota: 'actualizar todo' },
            patch: { nombre: 'PATCH', icono: 'pencil', nota: 'actualizar una parte' },
            del: { nombre: 'DELETE', icono: 'ban', nota: 'eliminar' }
        },
        tarjetas: [
            { t: 'Obtener todos los usuarios', z: 'get', si: 'GET sirve para leer información.' },
            { t: 'Obtener un usuario por su id', z: 'get', si: 'GET también trae un solo recurso.' },
            { t: 'Crear un usuario nuevo', z: 'post', si: 'POST envía los datos para crear el recurso.' },
            { t: 'Reemplazar toda la información de un usuario', z: 'put', si: 'PUT reemplaza el recurso completo.' },
            { t: 'Eliminar un usuario', z: 'del', si: 'DELETE borra el recurso indicado en la URL.' },
            { t: 'Cambiar solo el teléfono de un usuario', z: 'patch', si: 'PATCH modifica únicamente lo que envías.', no: 'Es un solo dato, no el usuario completo.' },
            { t: 'Verificar si la API está funcionando', z: 'get', si: 'Una consulta simple basta para saber si responde.', no: 'No se crea ni se cambia nada: solo se pregunta.' },
            { t: 'Enviar usuario y contraseña para iniciar sesión', z: 'post', si: 'Las credenciales viajan en el cuerpo de un POST, nunca en la URL.', no: 'Estos datos no deben verse en la URL: viajan en el cuerpo.' }
        ],
        xp: 30, insignia: 'mensajero',
        pista: '¿Lee, crea, reemplaza todo, cambia una parte o elimina?',
        fin: '¡Todas las peticiones llegaron a su destino!'
    });

    parejas('m3', {
        pares: [
            ['GET', '200 OK: entrega el recurso solicitado'],
            ['POST', '201 Created: crea un recurso nuevo'],
            ['PUT', '200 OK: actualiza el recurso completo'],
            ['DELETE', '204 No Content: elimina y no devuelve nada'],
            ['Error 400', 'Bad Request: la solicitud está mal hecha'],
            ['Error 401', 'Unauthorized: falta iniciar sesión'],
            ['Error 404', 'Not Found: el recurso no existe'],
            ['Error 500', 'Internal Server Error: falló el servidor']
        ],
        xp: 40, insignia: 'interprete',
        fin: '¡Ocho de ocho! Ya entiendes lo que responde un servidor.'
    });

    /* =====================================================
       EVALUACIÓN
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Qué es un endpoint en una API?',
            opciones: ['Una base de datos', 'Una URL específica que representa un recurso', 'Un lenguaje de programación', 'Un servidor físico'], correcta: 1,
            bien: 'Correcto: por ejemplo, /productos.',
            mal: 'Piensa en /productos o en /usuarios.', objetivo: 'o2' },
        { pregunta: '¿Cuál es la convención correcta para nombrar una URL en REST?',
            opciones: ['/get_productos', '/Producto', '/crearProducto', '/productos'], correcta: 3,
            bien: 'Correcto: en plural, en minúsculas y sin verbos.',
            mal: 'Plural, minúsculas y sin verbos.', objetivo: 'o2' },
        { pregunta: 'Si quieres crear un nuevo recurso, ¿qué método HTTP debes usar?',
            opciones: ['GET', 'PUT', 'DELETE', 'POST'], correcta: 3,
            bien: 'Correcto: POST envía los datos en el cuerpo y crea el recurso.',
            mal: 'Es el que ejecuta un INSERT por detrás.', objetivo: 'o1' },
        { pregunta: '¿Qué código de estado indica que un recurso fue creado con éxito?',
            opciones: ['200 OK', '404 Not Found', '201 Created', '500 Internal Server Error'], correcta: 2,
            bien: 'Correcto: es la respuesta típica de un POST.',
            mal: 'Busca la palabra inglesa que significa «creado».', objetivo: 'o1' },
        { pregunta: '¿Qué petición elimina el producto 5 según REST?',
            opciones: ['DELETE /productos/5', 'GET /borrar-producto/5', 'POST /productos/eliminar', 'DELETE /delete_producto'], correcta: 0,
            bien: 'Correcto: el método dice la acción y la URL dice cuál producto.',
            mal: 'La URL no lleva verbos: la acción la dice el método.', objetivo: 'o2' },
        { pregunta: 'Alguien intenta registrar un correo que ya existe. ¿Qué código es el más preciso?',
            opciones: ['200 OK', '409 Conflict', '204 No Content', '500 Internal Server Error'], correcta: 1,
            bien: 'Correcto: los datos chocan con algo que ya existe.',
            mal: 'Los datos chocan con otros. Busca la palabra inglesa para «conflicto».', objetivo: 'o1' },
        { pregunta: '¿Qué método y URL usarías para obtener la lista de todos los usuarios?',
            opciones: ['POST /usuarios', 'GET /usuario', 'GET /usuarios', 'PUT /usuarios'], correcta: 2,
            bien: 'Correcto: GET lee y /usuarios va en plural.',
            mal: 'Es una lectura, y el recurso va en plural.', objetivo: 'o1' },
        { pregunta: '¿Qué código indica que todo salió bien, pero no hay nada que devolver?',
            opciones: ['200 OK', '204 No Content', '404 Not Found', '201 Created'], correcta: 1,
            bien: 'Correcto: es común después de un DELETE.',
            mal: 'Es común en DELETE. «No Content» es «sin contenido».', objetivo: 'o1' },
        { pregunta: 'Llega un POST a /productos con { "precio": 15000 }, sin el nombre. ¿Qué debe hacer el servidor?',
            opciones: ['Guardar el producto con el nombre vacío', 'Responder 201 y pedir el nombre después', 'Responder 500, porque falló el servidor', 'Responder 400 con un mensaje en JSON, sin ejecutar el INSERT'], correcta: 3,
            bien: 'Correcto: primero revisa los datos y no toca la base si están incompletos.',
            mal: 'Recuerda el paso «Revisa» dentro del servidor: el error está en la petición.', objetivo: 'o3' },
        { pregunta: 'Tu endpoint creó un producto. ¿Cuál es la mejor respuesta para la app?',
            opciones: ['Código 200 y el texto «listo»', 'Código 201 y el producto creado, en JSON', 'Código 201 y el código SQL que se ejecutó', 'Código 404 y el id del producto'], correcta: 1,
            bien: 'Correcto: el código dice qué pasó y el JSON entrega los datos.',
            mal: 'Recuerda el último paso dentro del servidor.', objetivo: 'o3' }
    ];

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.portada-grid > :last-child', slide), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: 'back.out(1.6)', delay: .2, clearProps: 'transform' }))
        },
        alClic: b => { alPulsar.some(f => f(b)); },
        alIniciar: () => alInicio.forEach(f => f()),
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Excelente! Ya puedes diseñar una API clara y predecible.' } }
    });
})();
