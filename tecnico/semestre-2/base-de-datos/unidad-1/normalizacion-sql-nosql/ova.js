/* =========================================================
   OVA Normalización e introducción a modelos SQL / NoSQL · Familia Laboratorio de código
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-normalizacion-sql-nosql-v1',
        xpMax: 200,
        descubrimientos: ['problemas', 'fn1', 'fn2', 'fn3', 'formatos', 'tipos'],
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
    /** Tabla de una base de datos, para pintarla dentro de una lámina.
        marca: función (fila, n) que devuelve una clase para la fila. */
    const tabla = (nombre, columnas, filas, marca = () => '') => `<div class="tabla-bd" data-desliza><p class="tabla-nombre">${I('database')} ${nombre}</p><table>
        <thead><tr>${columnas.map(c => `<th>${c}</th>`).join('')}</tr></thead>
        <tbody>${filas.map((f, n) => `<tr class="${marca(f, n)}">${f.map(v => `<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

    /* Pregunta de comprobación: aparece al terminar de explorar la lámina
       y el descubrimiento (con sus XP) llega al responderla bien. */
    function preguntar(id) {
        const c = $(`[data-comprueba="${id}"]`);
        if (!c || !c.hidden) return;
        c.hidden = false;
        gsap.from(c, { y: 12, opacity: 0, duration: .4, clearProps: 'transform,opacity' });
    }
    function responder(b) {
        const c = b.closest('[data-comprueba]');
        if (!c) return false;
        if (c.classList.contains('resuelto')) return true;
        const ok = b.dataset.resp === c.dataset.correcta;
        $$('[data-resp]', c).forEach(x => x.classList.remove('mal'));
        b.classList.add(ok ? 'ok' : 'mal');
        $('.comprueba-retro', c).innerHTML = `${I(ok ? 'circle-check' : 'circle-help')} ${ok ? c.dataset.bien : c.dataset.mal}`;
        if (ok) { c.classList.add('resuelto'); descubrir(c.dataset.comprueba, b); }
        return true;
    }

    /** Explorar: botones [data-ver] que cambian un panel. Al ver todas las opciones aparece la pregunta de comprobación. */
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
            if (descubre && vistas.size === botones.length) preguntar(descubre);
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

    /** Misiones por casos: el motor las resuelve; aquí se explica cada respuesta.
        Se registra después del escuchador del motor, así que ve el caso ya resuelto. */
    function explicarCaso(e) {
        const b = e.target.closest('[data-opcion]'), caso = b && b.closest('.m3-caso[data-explica]');
        if (!caso) return;
        let ex = $('.explica', caso);
        if (!ex) { ex = document.createElement('p'); ex.className = 'explica'; caso.appendChild(ex); }
        ex.innerHTML = caso.classList.contains('resuelto') ? `${I('circle-check')} ${caso.dataset.explica}` : `${I('circle-help')} ${caso.dataset.pista}`;
    }

    /* =====================================================
       CONTENIDO: la papelería que guarda todo en una tabla
       ===================================================== */
    const COLUMNAS = ['id_venta', 'cliente', 'producto', 'precio', 'proveedor', 'tel_proveedor'];
    const VENTAS = [
        ['1', 'Marta', 'Cuaderno', '5000', 'Papeles Sinú', '300 111'],
        ['2', 'Iván', 'Cuaderno', '5000', 'Papeles Sinú', '300 111'],
        ['3', 'Marta', 'Borrador', '800', 'Útiles Ya', '310 555']
    ];
    const pintarVentas = (filas, marca) => caja => { $('[data-tabla]', caja).innerHTML = tabla('Ventas', COLUMNAS, filas, marca); };
    const resaltar = (n, cols, clase = '') => VENTAS.map((f, i) => f.map((v, c) => (n.includes(i) && cols.includes(c) ? `<mark class="${clase}">${v}</mark>` : v)));

    pasos('problemas', [
        { nota: '<b>Redundancia.</b> El precio y el proveedor del cuaderno están escritos dos veces. Con mil ventas, estarían mil veces.', hacer: pintarVentas(resaltar([0, 1], [2, 3, 4, 5])) },
        { nota: '<b>Problema al actualizar.</b> El proveedor cambió de teléfono, pero solo se corrigió una fila. ¿Cuál de los dos es el bueno?', hacer: pintarVentas(resaltar([0, 1], [5], 'mal').map((f, i) => (i === 0 ? [...f.slice(0, 5), '<mark class="mal">315 999</mark>'] : f))) },
        { nota: '<b>Problema al insertar.</b> Llegó un producto nuevo, pero nadie lo ha comprado. Sin venta, no hay dónde guardarlo.', hacer: pintarVentas([...VENTAS, ['<mark class="mal">¿?</mark>', '<mark class="mal">¿?</mark>', 'Regla', '1500', 'Útiles Ya', '310 555']], (f, i) => (i === 3 ? 'cambio' : '')) },
        { nota: '<b>Problema al eliminar.</b> Se borra la venta 3 y, sin querer, se pierde todo lo que se sabía del borrador y de su proveedor.', hacer: pintarVentas(VENTAS, (f, i) => (i === 2 ? 'fuera' : '')) }
    ], {
        inicio: 'Una papelería anota todo en esta tabla. Pulsa <b>Paso</b> para ver qué sale mal.',
        limpiar: pintarVentas(VENTAS),
        descubre: 'problemas'
    });

    /* 1FN: tocar las celdas que guardan varios valores */
    let filas1FN = [];
    const pintar1FN = () => {
        $('[data-1fn]').innerHTML = tabla('Ventas', ['id_venta', 'fecha', 'producto'], filas1FN.map((f, n) =>
            [f[0], `<button type="button" class="celda" data-celda1fn="${n}" data-col="1">${f[1]}</button>`, `<button type="button" class="celda" data-celda1fn="${n}" data-col="2">${f[2]}</button>`]), f => (f[3] ? 'cambio' : ''));
    };
    const iniciar1FN = () => {
        filas1FN = [ ['1', '3 de mayo', 'Cuaderno, Lápiz'], ['2', '4 de mayo', 'Borrador'], ['3', '4 de mayo', 'Regla, Lápiz']];
        $('[data-1fn-nota]').innerHTML = 'Dos celdas guardan <b>más de un valor</b>. Tócalas para separarlas.';
        $('[data-1fn-nota]').classList.remove('mal');
        pintar1FN();
    };
    alInicio.push(iniciar1FN);
    alPulsar.push(b => {
        if (b.dataset.reinicio1fn !== undefined) { iniciar1FN(); return true; }
        if (b.dataset.celda1fn === undefined) return false;
        const n = +b.dataset.celda1fn, fila = filas1FN[n], nota = $('[data-1fn-nota]');
        const valores = b.dataset.col === '2' ? fila[2].split(', ') : [fila[1]];
        nota.classList.toggle('mal', valores.length < 2);
        if (valores.length < 2) { nota.innerHTML = `${I('circle-help')} «${valores[0]}» es un solo valor: esa celda ya cumple la regla.`; return true; }
        filas1FN.splice(n, 1, ...valores.map(v => [fila[0], fila[1], v, true]));
        pintar1FN();
        if (filas1FN.some(f => f[2].includes(','))) nota.innerHTML = `${I('circle-check')} Ahora hay una fila por producto. Falta una celda.`;
        else {
            nota.innerHTML = `${I('circle-check')} <b>¡Tabla en 1FN!</b> Como la venta 1 ocupa dos filas, ahora la clave es la pareja <b>id_venta + producto</b>.`;
            descubrir('fn1', $('[data-reinicio1fn]'));
        }
        return true;
    });

    /* 2FN: de qué parte de la clave depende cada columna */
    const DETALLE = (cols, marca) => tabla('Ventas', ['id_venta', 'producto', ...cols], [
        ['1', 'Cuaderno', '2', '5000', '3 de mayo'], ['1', 'Lápiz', '4', '1200', '3 de mayo'], ['3', 'Lápiz', '1', '1200', '4 de mayo']
    ].map(f => f.map((v, c) => (c < 2 || c === marca ? `<mark class="${c === marca && marca > 2 ? 'mal' : ''}">${v}</mark>` : v))));
    const COLS2 = ['cantidad', 'precio', 'fecha'];
    explorar('fn2', {
        cantidad: DETALLE(COLS2, 2) + '<p><b>Depende de toda la clave.</b> Para saber cuántos se vendieron necesitas la venta <b>y</b> el producto. Se queda en esta tabla.</p>',
        precio: DETALLE(COLS2, 3) + '<p><b>Depende solo del producto.</b> El lápiz vale 1200 en cualquier venta, y por eso el dato se repite. Se va a otra tabla.</p>',
        fecha: DETALLE(COLS2, 4) + '<p><b>Depende solo de la venta.</b> La fecha es la misma para todo lo que se compró en ella. También se va a otra tabla.</p>',
        final: `<div class="tres">${tabla('Ventas', ['id_venta', 'fecha'], [ ['1', '3 de mayo'], ['3', '4 de mayo']])}${tabla('Detalle', ['id_venta', 'producto', 'cantidad'], [ ['1', 'Cuaderno', '2'], ['1', 'Lápiz', '4'], ['3', 'Lápiz', '1']])}${tabla('Productos', ['producto', 'precio'], [ ['Cuaderno', '5000'], ['Lápiz', '1200']])}</div><p><b>¡Tablas en 2FN!</b> El precio del lápiz ahora está escrito una sola vez.</p>`
    }, 'fn2');

    /* 3FN: la cadena producto → proveedor → teléfono */
    const PRODUCTOS = [ ['Cuaderno', '5000', 'Papeles Sinú', '300 111'], ['Lápiz', '1200', 'Papeles Sinú', '300 111'], ['Borrador', '800', 'Útiles Ya', '310 555']];
    const pintarProductos = marca => caja => {
        $('[data-tabla]', caja).innerHTML = tabla('Productos', ['producto', 'precio', 'proveedor', 'tel_proveedor'], PRODUCTOS.map(f => f.map((v, c) => (marca.includes(c) ? `<mark class="${c === 3 ? 'mal' : ''}">${v}</mark>` : v))));
    };
    pasos('fn3', [
        { nota: 'El <b>proveedor</b> depende del producto, que es la clave. Hasta aquí, todo bien.', hacer: pintarProductos([0, 2]) },
        { nota: 'Pero el <b>teléfono</b> depende del proveedor, no del producto. Es una <b>dependencia transitiva</b>: producto → proveedor → teléfono.', hacer: pintarProductos([2, 3]) },
        { nota: '<b>¡Tablas en 3FN!</b> Los datos del proveedor pasan a su propia tabla. Si cambia de teléfono, se corrige en un solo lugar.',
            hacer: caja => { $('[data-tabla]', caja).innerHTML = `<div class="dos">${tabla('Productos', ['producto', 'precio', 'proveedor'], PRODUCTOS.map(f => f.slice(0, 3)))}${tabla('Proveedores', ['proveedor', 'telefono'], [ ['Papeles Sinú', '300 111'], ['Útiles Ya', '310 555']])}</div>`; } }
    ], { inicio: '¿De qué depende cada columna? Pulsa <b>Paso</b> para seguir la cadena.', limpiar: pintarProductos([]), descubre: 'fn3' });

    /* El mismo dato en SQL y en NoSQL */
    explorar('formatos', {
        sql: `<div class="dos">${tabla('Clientes', ['id', 'nombre', 'ciudad'], [ ['7', 'Marta', 'Lorica']])}${tabla('Telefonos', ['id_cliente', 'numero'], [ ['7', '300 111'], ['7', '310 222']])}</div>
            <p><b>Tablas relacionadas.</b> Todas las filas tienen las mismas columnas, y la clave <b>7</b> conecta las dos tablas.</p>`,
        nosql: `<div class="dos"><pre class="codigo"><code><span class="linea">{</span><span class="linea">  <span class="str">"nombre"</span>: <span class="str">"Marta"</span>,</span><span class="linea">  <span class="str">"ciudad"</span>: <span class="str">"Lorica"</span>,</span><span class="linea">  <span class="str">"telefonos"</span>: [<span class="str">"300 111"</span>, <span class="str">"310 222"</span>]</span><span class="linea">}</span></code></pre><div><p><b>Un documento.</b> Todo lo de Marta está junto, sin separar en tablas.</p><p>La lista de teléfonos va dentro del mismo documento.</p></div></div>`,
        nuevo: `<div class="dos">${tabla('Clientes', ['id', 'nombre', 'ciudad', '<mark>instagram</mark>'], [ ['7', 'Marta', 'Lorica', '@marta'], ['8', 'Iván', 'Cereté', 'NULL']])}<pre class="codigo"><code><span class="linea">{</span><span class="linea">  <span class="str">"nombre"</span>: <span class="str">"Marta"</span>,</span><span class="linea">  <span class="str">"ciudad"</span>: <span class="str">"Lorica"</span>,</span><span class="linea">  <span class="str">"instagram"</span>: <span class="str">"@marta"</span></span><span class="linea">}</span></code></pre></div>
            <p>Marta quiere dejar su Instagram. En <b>SQL</b> se agrega una columna para todos los clientes. En <b>NoSQL</b> se agrega solo en su documento.</p>`
    }, 'formatos');

    /* Los cuatro tipos de NoSQL */
    explorar('tipos', {
        clave: `<div class="dos"><pre class="codigo"><code><span class="linea"><span class="str">"sesion:marta"</span>  → <span class="str">"abierta"</span></span><span class="linea"><span class="str">"carrito:marta"</span> → <span class="str">"2 cuadernos"</span></span><span class="linea"><span class="str">"visitas:hoy"</span>   → <span class="num">358</span></span></code></pre><div><h3>Clave–valor · Redis</h3><p>Como un casillero: das la clave y recibes lo que hay adentro.</p><p><b>Sirve para</b> sesiones abiertas y carritos de compra.</p></div></div>`,
        documentos: `<div class="dos"><pre class="codigo"><code><span class="linea">{ <span class="str">"autor"</span>: <span class="str">"Ana"</span>,</span><span class="linea">  <span class="str">"texto"</span>: <span class="str">"¡Hola!"</span> }</span><span class="linea"> </span><span class="linea">{ <span class="str">"autor"</span>: <span class="str">"Luis"</span>,</span><span class="linea">  <span class="str">"video"</span>: <span class="str">"gol.mp4"</span>,</span><span class="linea">  <span class="str">"etiquetas"</span>: [<span class="str">"fútbol"</span>] }</span></code></pre><div><h3>Documentos · MongoDB</h3><p>Cada registro es una ficha completa, y las fichas pueden ser distintas entre sí.</p><p><b>Sirve para</b> publicaciones, catálogos y perfiles.</p></div></div>`,
        columnas: `<div class="dos"><pre class="codigo"><code><span class="linea">clave: sensor rio-sinu</span><span class="linea">  <span class="num">08</span>:<span class="num">00</span> → nivel: <span class="num">2.1</span> m</span><span class="linea">  <span class="num">09</span>:<span class="num">00</span> → nivel: <span class="num">2.3</span> m</span><span class="linea">  <span class="num">10</span>:<span class="num">00</span> → nivel: <span class="num">2.8</span> m, lluvia: sí</span></code></pre><div><h3>Familias de columnas · Cassandra</h3><p>Junta las filas que comparten una clave y reparte esos grupos entre muchos servidores. Cada fila puede tener sus propias columnas.</p><p><b>Sirve para</b> mediciones de sensores e historiales enormes.</p></div></div>`,
        grafos: `<div class="dos"><svg class="grafo" viewBox="0 0 440 200" role="img" aria-label="Ana sigue a Luis, Luis sigue a Sofía y Ana sigue a Sofía">
            <g class="arista"><line x1="80" y1="50" x2="360" y2="50"/><line x1="80" y1="50" x2="220" y2="160"/><line x1="360" y1="50" x2="220" y2="160"/><text x="220" y="40">sigue a</text><text x="106" y="118">sigue a</text><text x="334" y="118">sigue a</text></g>
            <g class="vertice"><circle cx="80" cy="50" r="38"/><text x="80" y="56">Ana</text></g><g class="vertice"><circle cx="360" cy="50" r="38"/><text x="360" y="56">Luis</text></g><g class="vertice"><circle cx="220" cy="160" r="38"/><text x="220" y="166">Sofía</text></g></svg>
            <div><h3>Grafos · Neo4j</h3><p>Guarda <b>nodos</b> (personas, lugares) y las <b>relaciones</b> que los unen.</p><p><b>Sirve para</b> amistades, rutas y recomendaciones.</p></div></div>`
    }, 'tipos');

    /* =====================================================
       MISIONES (la misión 1 va por casos, en el HTML)
       ===================================================== */
    clasificar('m2', {
        zonas: {
            estudiante: { nombre: 'Estudiante', icono: 'user', nota: 'clave: id_estudiante' },
            docente: { nombre: 'Docente', icono: 'presentation', nota: 'clave: id_docente' },
            curso: { nombre: 'Curso', icono: 'book-open', nota: 'clave: id_curso' },
            matricula: { nombre: 'Matrícula', icono: 'clipboard-list', nota: 'clave: codigo_matricula' }
        },
        tarjetas: [
            { t: 'Nombre del estudiante: Ana López', z: 'estudiante', si: 'Ahora Ana aparece una sola vez.' },
            { t: 'Nombre del docente: Carlos Pérez', z: 'docente', si: 'Si cambia un dato suyo, se corrige en un solo lugar.' },
            { t: 'Nombre del curso: Matemáticas', z: 'curso', si: 'El curso existe aunque nadie se haya matriculado.' },
            { t: 'Salón: 201', z: 'curso', si: 'El salón depende del curso, no de cada estudiante.', no: 'Mira la tabla: ¿qué tienen en común las dos filas del salón 201?' },
            { t: 'Nota: 4.5', z: 'matricula', si: 'La nota depende del estudiante y del curso a la vez.', no: 'Ana tiene dos notas y Matemáticas también. ¿Qué tabla une a un estudiante con un curso?' },
            { t: 'id_docente, para saber quién dicta el curso', z: 'curso', si: 'Así cada curso queda conectado con su docente.', no: 'Es una clave que conecta. ¿Qué tabla necesita saber quién dicta?' },
            { t: 'id_estudiante, para saber quién se matriculó', z: 'matricula', si: 'Así cada matrícula queda conectada con su estudiante.', no: 'Es una clave que conecta. ¿Qué tabla une al estudiante con su curso?' },
            { t: 'id_curso, para saber en qué se matriculó', z: 'matricula', si: 'Así cada matrícula queda conectada con su curso.', no: 'Es una clave que conecta. ¿Qué tabla une al estudiante con su curso?' }
        ],
        xp: 40, insignia: 'arquitecto',
        pista: 'Pregúntate de quién es ese dato.',
        fin: '¡Diseño completo! Curso apunta a Docente; Matrícula apunta a Estudiante y a Curso.'
    });

    /* Misión 3: justificación escrita con lista de control */
    const sinTildes = t => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    const CRITERIOS = {
        largo: ['escribir al menos 50 palabras', t => (t.match(/\S+/g) || []).length >= 50],
        repetir: ['explicar qué pasa con los datos repetidos', t => /repet|repit|redundan|duplic/.test(t)],
        tablas: ['contar cómo quedaron separadas las tablas', t => /tabla/.test(t) && /separ|divid|propia|cuatro|independ/.test(t)],
        cambios: ['decir qué mejora al actualizar, insertar o eliminar', t => /actualiz|insert|elimin|borr|correg|corrig|modific|cambi/.test(t)],
        ejemplo: ['dar un ejemplo de la tabla del colegio', t => /ana|juan|carlos|laura|matematicas|ciencias|salon|docente|201|305/.test(t)]
    };
    const CLAVE_TEXTO = 'ova-normalizacion-sql-nosql-texto';
    const campoTexto = () => $('[data-justifica]');
    const medirTexto = () => { const t = sinTildes(campoTexto().value); return Object.entries(CRITERIOS).map(([k, [falta, f]]) => ({ k, falta, ok: f(t) })); };
    const pintarControl = () => {
        medirTexto().forEach(c => { const li = $(`[data-req="${c.k}"]`); li.classList.toggle('cumple', c.ok); $('em', li).textContent = c.ok ? 'sí' : '—'; });
        $('[data-palabras]').textContent = `${(campoTexto().value.match(/\S+/g) || []).length} palabras`;
    };
    alInicio.push(() => {
        try { campoTexto().value = localStorage.getItem(CLAVE_TEXTO) || ''; } catch { /* sin almacenamiento */ }
        pintarControl();
    });
    document.addEventListener('input', e => {
        if (!e.target.matches('[data-justifica]')) return;
        try { localStorage.setItem(CLAVE_TEXTO, e.target.value); } catch { /* sin almacenamiento */ }
        pintarControl();
    });
    alPulsar.push(b => {
        if (b.dataset.revisar !== undefined) {
            const faltan = medirTexto().filter(c => !c.ok);
            if (faltan.length) retro('m3', false, `Te falta ${faltan[0].falta}.`);
            else retro('m3', true, completarMision('m3', 'argumentador', 30, b) ? '¡Buen argumento! Copia tu texto y entrégalo en el aula virtual.' : '¡Todo en orden! Ya habías completado esta misión.');
            return true;
        }
        if (b.dataset.copiar === undefined) return false;
        const original = b.innerHTML, listo = () => { b.innerHTML = `${I('check')} Copiado`; setTimeout(() => { b.innerHTML = original; }, 1800); };
        if (navigator.clipboard) navigator.clipboard.writeText(campoTexto().value.trim()).then(listo, () => campoTexto().select());
        else campoTexto().select();
        return true;
    });

    /* Misión 4: SQL o NoSQL, con dos razones */
    alPulsar.push(b => {
        const caso = b.closest('[data-caso]');
        if (caso && b.dataset.tipo) {
            $$('[data-tipo]', caso).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
            caso.classList.remove('bien', 'revisar');
            return true;
        }
        if (caso && b.dataset.razon) {
            const puesta = b.getAttribute('aria-pressed') === 'true';
            if (!puesta && $$('[data-razon][aria-pressed="true"]', caso).length === 2) { retro('m4', false, 'Son dos razones por caso. Quita una para cambiarla.'); return true; }
            b.setAttribute('aria-pressed', String(!puesta));
            caso.classList.remove('bien', 'revisar');
            return true;
        }
        if (b.dataset.comprobar4 === undefined) return false;
        const casos = $$('[data-caso]');
        const incompletos = casos.filter(c => !$('[data-tipo][aria-pressed="true"]', c) || $$('[data-razon][aria-pressed="true"]', c).length < 2);
        if (incompletos.length) { retro('m4', false, 'En cada caso elige SQL o NoSQL y marca dos razones.'); return true; }
        const malos = casos.filter(c => {
            const tipo = $('[data-tipo][aria-pressed="true"]', c).dataset.tipo === c.dataset.caso;
            const razones = $$('[data-razon][aria-pressed="true"]', c).every(r => r.dataset.razon === 'si');
            c.classList.toggle('bien', tipo && razones); c.classList.toggle('revisar', !(tipo && razones));
            return !(tipo && razones);
        });
        if (malos.length) retro('m4', false, `${I('circle-help')} Revisa ${malos.length === 1 ? 'el caso marcado' : `los ${malos.length} casos marcados`}. Pista: ${malos[0].dataset.pista}`);
        else retro('m4', true, completarMision('m4', 'estratega', 40, b) ? '¡Bien decidido! No hay una base de datos mejor que otra: depende de lo que necesite el sistema.' : '¡Todo correcto! Ya habías completado esta misión.');
        return true;
    });

    /* =====================================================
       EVALUACIÓN
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Cuál es el principal objetivo de la normalización en una base de datos?',
            opciones: ['Aumentar la cantidad de tablas', 'Reducir redundancia y mejorar la organización de los datos', 'Eliminar claves primarias', 'Convertir datos en formato JSON'], correcta: 1,
            bien: 'Correcto: cada dato se guarda una sola vez y en su lugar.',
            mal: 'Recuerda la papelería: ¿qué problema causaba tener el teléfono repetido?', objetivo: 'o1' },
        { pregunta: 'Para que una tabla cumpla con la Primera Forma Normal (1FN) es necesario que:',
            opciones: ['Todos los datos sean numéricos', 'Cada atributo contenga un valor único e indivisible', 'La tabla tenga más de una clave primaria', 'No existan relaciones con otras tablas'], correcta: 1,
            bien: 'Correcto: un solo valor por celda.',
            mal: 'Piensa en la celda «Cuaderno, Lápiz»: ¿por qué hubo que separarla?', objetivo: 'o2' },
        { pregunta: '¿Cuándo se cumple la Segunda Forma Normal (2FN)?',
            opciones: ['Cuando la tabla está en 1FN y todos los atributos dependen completamente de la clave primaria', 'Cuando se eliminan todas las tablas', 'Cuando la base de datos tiene una sola tabla', 'Cuando se eliminan las claves externas'], correcta: 0,
            bien: 'Correcto: ninguna columna depende solo de una parte de la clave.',
            mal: 'Recuerda el precio: dependía solo de una parte de la clave.', objetivo: 'o2' },
        { pregunta: 'Una dependencia transitiva ocurre cuando:',
            opciones: ['Un atributo depende de otro atributo que no es clave', 'Todos los datos dependen de la clave primaria', 'No existen relaciones entre tablas', 'La base de datos no tiene duplicados'], correcta: 0,
            bien: 'Correcto: como el teléfono, que dependía del proveedor y no del producto.',
            mal: 'Piensa en la cadena producto → proveedor → teléfono.', objetivo: 'o3' },
        { pregunta: '¿Cuál característica describe mejor a las bases de datos NoSQL?',
            opciones: ['Estructura rígida y relaciones complejas', 'Uso exclusivo de tablas', 'Flexibilidad y escalabilidad en grandes volúmenes de datos', 'Uso obligatorio de claves foráneas'], correcta: 2,
            bien: 'Correcto: aceptan datos de distinta forma y crecen con facilidad.',
            mal: 'Recuerda para qué nació NoSQL: muchísimos datos con formas distintas.', objetivo: 'o4' },
        { pregunta: '¿Cuál de los siguientes es un ejemplo de base de datos orientada a documentos?',
            opciones: ['MySQL', 'PostgreSQL', 'MongoDB', 'Oracle'], correcta: 2,
            bien: 'Correcto: MongoDB guarda cada registro como un documento.',
            mal: 'Las otras tres trabajan con tablas.', objetivo: 'o4' },
        { pregunta: 'Una de las ventajas del modelo relacional es:',
            opciones: ['Manejar datos sin estructura', 'Alta organización mediante tablas relacionadas', 'No usar reglas de diseño', 'No utilizar claves'], correcta: 1,
            bien: 'Correcto: las claves conectan las tablas y todo queda en su lugar.',
            mal: 'Piensa en lo que hace SQL que NoSQL no hace igual.', objetivo: 'o5' },
        { pregunta: '¿Qué tipo de base de datos representa información mediante nodos y relaciones?',
            opciones: ['Clave–valor', 'Documentos', 'Grafos', 'Tablas'], correcta: 2,
            bien: 'Correcto: es ideal para amistades, rutas y recomendaciones.',
            mal: 'Recuerda el dibujo de Ana, Luis y Sofía.', objetivo: 'o4' },
        { pregunta: 'En una tabla de una biblioteca, la dirección de la editorial se repite en cada libro. ¿Cómo lo corriges?',
            opciones: ['Borrando la dirección de algunos libros', 'Creando una tabla Editorial y guardando ahí su dirección', 'Escribiendo la dirección en mayúsculas', 'Agregando una columna «dirección 2»'], correcta: 1,
            bien: 'Correcto: la dirección se escribe una vez y cada libro apunta a su editorial.',
            mal: 'La dirección depende de la editorial, no del libro.', objetivo: 'o3' },
        { pregunta: 'Un cliente quiere guardar un dato que nadie más tiene. ¿En qué se diferencian SQL y NoSQL?',
            opciones: ['En los dos casos hay que crear otra base de datos', 'En SQL se agrega una columna para todos; en NoSQL, solo en su documento', 'NoSQL no permite agregar datos nuevos', 'SQL acepta cualquier dato sin cambiar la tabla'], correcta: 1,
            bien: 'Correcto: la tabla tiene forma fija y el documento es flexible.',
            mal: 'Recuerda el Instagram de Marta en las dos vistas.', objetivo: 'o5' }
    ];

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.portada-grid > :last-child', slide), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: 'back.out(1.6)', delay: .2, clearProps: 'transform' }))
        },
        alClic: b => { if (!responder(b)) alPulsar.some(f => f(b)); },
        alIniciar: () => alInicio.forEach(f => f()),
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Excelente! Ya sabes ordenar los datos y elegir dónde guardarlos.' } }
    });
    document.addEventListener('click', explicarCaso);
})();
