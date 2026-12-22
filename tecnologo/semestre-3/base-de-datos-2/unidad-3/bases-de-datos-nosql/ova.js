/* =========================================================
   OVA Bases de datos NoSQL: documental, clave-valor, columnar y de grafos
   Bases de Datos II · Unidad 3 · Familia Laboratorio de código
   El motor común (comun/motor.js) se encarga de la navegación, el
   progreso, las insignias y la evaluación. Aquí va lo propio del tema.
   Los datos salen de recursos/bd_distribuidora_sinu_u3.sql.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-bd2-u3-bases-de-datos-nosql-v1',
        xpMax: 190,
        descubrimientos: ['agregado', 'cap', 'doc', 'clave', 'columnas', 'grafo', 'elegir'],
        iconoDescubrimientos: 'search',
        colores: ['#22c55e', '#fbbf24', '#16a34a', '#f59e0b', '#86efac']
    });
    const { $, $$, descubrir, completarMision, retro, registrar } = ova;

    /* =====================================================
       HERRAMIENTAS DE LA UNIDAD (tablas, pestañas y misiones)
       ===================================================== */
    /** Colorea una consulta SQL: palabras clave, textos, números y comentarios. */
    const CLAVES = ('SELECT DISTINCT FROM WHERE INNER LEFT RIGHT FULL CROSS JOIN ON USING GROUP ORDER BY HAVING LIMIT AS AND OR NOT IN EXISTS IS NULL ANY ALL UNION CASE WHEN THEN ELSE END '
        + 'WITH RECURSIVE CREATE REPLACE VIEW MATERIALIZED REFRESH INDEX UNIQUE INSERT INTO VALUES UPDATE SET DELETE CHECK OPTION ROLLUP FILTER DESC ASC BETWEEN LIKE EXPLAIN ANALYZE '
        + 'FUNCTION PROCEDURE TRIGGER RETURNS RETURN LANGUAGE DECLARE BEGIN IF ELSIF ELSEIF RAISE EXCEPTION NOTICE CALL LOOP FOR EACH ROW STATEMENT BEFORE AFTER INSTEAD OF EXECUTE '
        + 'COMMIT ROLLBACK SAVEPOINT TO START TRANSACTION ISOLATION LEVEL READ UNCOMMITTED COMMITTED REPEATABLE SERIALIZABLE NOWAIT SKIP LOCKED STABLE VOLATILE IMMUTABLE '
        + 'RETURNING OLD NEW DEFAULT OUT INOUT DELIMITER SIGNAL SQLSTATE TABLE DROP ALTER ADD SHOW STRICT USING ERRCODE FOUND DATA SQL READS MESSAGE_TEXT SHARE '
        + 'ROLE GRANT REVOKE LOGIN NOLOGIN PASSWORD VALID UNTIL POLICY ENABLE SECURITY DEFINER PUBLIC SCHEMA USAGE PRIVILEGES TABLES RESET MAINTAIN BYPASSRLS SYSTEM COLUMN EXTENSION KEYSPACE PRIMARY KEY CLUSTERING PARTITION MATCH '
        + 'COUNT SUM AVG MIN MAX ROUND COALESCE STRING_AGG EXTRACT CAST DATE YEAR MONTH').split(' ').join('|');
    const escapar = t => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const pintar = texto => {
        const re = new RegExp(`(--[^\\n]*)|('[^']*')|\\b(${CLAVES})\\b|\\b(\\d+(?:\\.\\d+)?)\\b`, 'g');
        let html = '', i = 0;
        for (const m of texto.matchAll(re)) {
            const clase = m[1] ? 'cm' : m[2] ? 'str' : m[3] ? 'kw' : 'num';
            html += escapar(texto.slice(i, m.index)) + `<span class="${clase}">${escapar(m[0])}</span>`;
            i = m.index + m[0].length;
        }
        return html + escapar(texto.slice(i));
    };
    const numero = n => String(n).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    const celda = v => v === null ? '<i class="nulo">NULL</i>' : typeof v === 'number' ? numero(v) : v;
    /** Tabla de resultados. clase(fila, i) da la clase de cada fila; vivas son las columnas resaltadas. */
    const tabla = (cols, filas, { clase = () => '', vivas = [], extra = '' } = {}) => {
        const der = cols.map((_, c) => filas.some(f => typeof f[c] === 'number') && filas.every(f => f[c] === null || typeof f[c] === 'number'));
        const cl = c => [der[c] ? 'der' : '', vivas.includes(c) ? 'viva' : ''].join(' ').trim();
        const cabeza = cols.map((t, c) => `<th class="${cl(c)}">${t}</th>`).join('');
        const cuerpo = filas.map((f, i) => `<tr class="${clase(f, i) || ''}">${f.map((v, c) => `<td class="${cl(c)}">${celda(v)}</td>`).join('')}</tr>`).join('');
        return `<div class="caja-tabla" tabindex="0" role="region" aria-label="Tabla de resultados"><table class="sql ${extra}"><thead><tr>${cabeza}</tr></thead><tbody>${cuerpo}</tbody></table></div>`;
    };
    /** Cambia el contenido de un elemento y lo hace aparecer. */
    const mostrar = (sel, html) => {
        const e = $(sel);
        e.innerHTML = html;
        gsap.fromTo(e, { opacity: .2 }, { opacity: 1, duration: .35 });
        return e;
    };
    /** Deja presionada una sola pestaña de su grupo. */
    const presionar = b => {
        $$('.pest', b.closest('.pestanas')).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        b.classList.add('vista');
    };
    /** Al explorar todas las partes aparece una pregunta corta; el descubrimiento se gana al acertarla. */
    const visitas = {};
    const visitar = (id, parte, total, boton) => {
        (visitas[id] = visitas[id] || new Set()).add(parte);
        if (visitas[id].size >= total) preguntar(id);
    };
    function preguntar(id) {
        const caja = $(`[data-comprueba="${id}"]`), lamina = caja.closest('section');
        // Si la lámina queda muy llena, la consigna (que ya se cumplió) le deja su lugar a la pregunta
        const acomodar = () => { if (!ova.MOVIL && caja.offsetTop + caja.offsetHeight > 700) $('.lead', lamina).hidden = true; };
        if (caja.innerHTML) return acomodar();
        if (ova.estado.descubrimientos[id]) return;
        caja.innerHTML = `<p><b>Compruébalo.</b> ${escapar(PREGUNTAS[id][0])}</p><div class="pestanas">${PREGUNTAS[id][1].map((t, n) => `<button type="button" class="pest" data-accion="responder" data-n="${n}">${escapar(t)}</button>`).join('')}</div><p class="comprueba-nota"></p>`;
        if (ova.MOVIL) caja.scrollIntoView({ block: 'nearest' });
        acomodar();
        gsap.fromTo(caja, { opacity: .2 }, { opacity: 1, duration: .35 });
    }
    function responder(b) {
        const caja = b.closest('.comprueba'), id = caja.dataset.comprueba, [, , correcta, bien, mal] = PREGUNTAS[id];
        if (caja.classList.contains('acertada')) return;
        const ok = +b.dataset.n === correcta;
        $$('.pest', caja).forEach(x => x.classList.remove('mal'));
        b.classList.add(ok ? 'ok' : 'mal');
        $('.comprueba-nota', caja).textContent = ok ? `Correcto: ${bien}` : `Todavía no. Pista: ${mal}`;
        if (!ok) return;
        caja.classList.add('acertada');
        descubrir(id, b);
    }

    /* ---------- Misiones: completar, ordenar y resolver casos ---------- */
    const avance = {};
    /** Una misión puede tener una o dos partes; el XP llega al cumplirlas todas. */
    function cumplir(id, parte, boton) {
        const m = MISIONES[id];
        (avance[id] = avance[id] || new Set()).add(parte);
        if (avance[id].size < (m.partes || 1)) return retro(id, true, 'Primera parte lista. Falta la otra para completar la misión.');
        const nueva = completarMision(id, id, 40, boton);
        retro(id, true, m.fin + (nueva ? '' : ' (Ya habías completado esta misión.)'));
    }
    const limpio = t => String(t).trim().toLowerCase().replace(/[.\s]/g, '');
    function comprobar(b) {
        const id = b.dataset.mision, campos = $$(`[data-huecos="${id}"] [data-ok]`);
        let primera = null, bien = 0;
        campos.forEach(c => {
            const ok = c.dataset.ok.split('|').some(t => limpio(t) === limpio(c.value)); // «|» separa las respuestas válidas
            c.classList.toggle('ok', ok);
            c.classList.toggle('mal', !ok);
            c.setAttribute('aria-invalid', String(!ok));
            if (ok) bien++; else if (!primera) primera = c;
        });
        if (!primera) return cumplir(id, 'huecos', b);
        retro(id, false, `${bien} de ${campos.length} correctos. Pista: ${primera.value ? primera.dataset.pista : 'completa todos los espacios.'}`);
    }
    function ordenar(b) {
        const grupo = b.closest('[data-orden]'), id = grupo.dataset.orden;
        if (b.dataset.puesto) return;
        const sig = $$('[data-puesto]', grupo).length + 1;
        if (+b.dataset.n !== sig) {
            gsap.fromTo(b, { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1, .3)' });
            return retro(id, false, `Ese todavía no. Pista: ${b.dataset.pista}`);
        }
        b.dataset.puesto = sig;
        if (sig === $$('.orden-btn', grupo).length) cumplir(id, 'orden', b);
        else retro(id, true, `Bien, paso ${sig} en su lugar. ¿Cuál sigue?`);
    }
    function resolver(b) {
        const c = b.closest('.m3-caso'), grupo = b.closest('[data-casos]');
        if (!c || !grupo || c.classList.contains('resuelto')) return;
        const id = grupo.dataset.casos, ok = b.dataset.opcion === c.dataset.correcta;
        $$('button', c).forEach(x => x.classList.remove('mal'));
        b.classList.add(ok ? 'ok' : 'mal');
        $('.caso-nota', c).textContent = ok ? `Correcto: ${c.dataset.bien}` : `Todavía no. Pista: ${c.dataset.mal}`;
        if (!ok) { gsap.fromTo(c, { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1, .3)' }); return; }
        c.classList.add('resuelto');
        const total = $$('.m3-caso', grupo).length, hechos = $$('.resuelto', grupo).length;
        if (hechos === total) cumplir(id, 'casos', b);
        else retro(id, true, `${hechos} de ${total} casos resueltos.`);
    }
    function alClic(b) {
        if (b.classList.contains('orden-btn')) ordenar(b);
        else if (b.dataset.opcion !== undefined) resolver(b);
    }
    const portada = slide => registrar(gsap.fromTo($$('.codigo', slide), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: 'back.out(1.6)', delay: .2, clearProps: 'transform' }));

    /* ---------- Código, contadores, flujos y sesiones ---------- */
    const pre = (texto, clase = 'chico') => `<pre class="codigo ${clase}"><code>${pintar(texto)}</code></pre>`;
    const datos = pares => pares.map(([t, n]) => `<div class="traza-dato"><span>${t}</span><b>${n}</b></div>`).join('');
    const error = t => `<span class="error">ERROR:  ${t}</span>`;
    /** Cajas de un flujo. Estados: viva (ahora), lista (pasó), mala (falló), apagada (no se usa). */
    const caja = (titulo, estado = '', nota = '') => `<div class="fase ${estado}"><b>${titulo}</b>${nota ? `<small>${nota}</small>` : ''}</div>`;
    const flujo = cajas => `<div class="fases">${cajas.join('<span class="fase-sig" aria-hidden="true">→</span>')}</div>`;
    /** Dos sesiones en paralelo. Cada fila: [sesión 1 o 2, código, resultado, estado]. */
    const sesiones = (nombres, filas, hasta = filas.length) => `<div class="sesiones"><div class="ses-cab s1">${nombres[0]}</div><div class="ses-cab s2">${nombres[1]}</div>${filas.map(([s, sql, sale, est = ''], i) =>
        `<div class="ses-paso s${s} ${est} ${i >= hasta ? 'oculto' : i === hasta - 1 ? 'ultimo' : ''}"><code>${pintar(sql)}</code>${sale ? `<span>${sale}</span>` : ''}</div>`).join('')}</div>`;
    /** Recorrido por pasos: pinta el paso actual y gana el descubrimiento al llegar al último. */
    const ACC = {};
    const recorrido = (id, total, ver) => {
        let i = 0;
        const pintarPaso = () => { ver(i); $(`[data-accion="${id}"]`).disabled = i === total - 1; };
        ACC[id] = b => { if (i < total - 1) i++; pintarPaso(); if (i === total - 1) descubrir(id, b); };
        ACC[id + '-otra'] = () => { i = 0; pintarPaso(); };
        return pintarPaso;
    };
    /** Pestañas: pinta la elegida y gana el descubrimiento al verlas todas. */
    const explorar = (id, claves, ver) => {
        ACC[id] = b => { presionar(b); ver(b.dataset.v); visitar(id, b.dataset.v, claves.length, b); };
        return () => { $(`[data-accion="${id}"][data-v="${claves[0]}"]`).setAttribute('aria-pressed', 'true'); ver(claves[0]); };
    };
    /** Situaciones de una en una. Cada caso: [texto, respuesta, por qué, pista]. */
    const decision = (id, casos) => {
        let i = 0, lista = false;
        const ver = () => {
            lista = false;
            $(`#${id}-num`).textContent = `Situación ${i + 1} de ${casos.length}`;
            mostrar(`#${id}-caso`, casos[i][0]);
            $(`#${id}-texto`).innerHTML = 'Elige una opción.';
            $(`#${id}-texto`).classList.remove('alerta');
            $$(`[data-accion="${id}"]`).forEach(b => { b.setAttribute('aria-pressed', 'false'); b.classList.remove('vista'); });
            $(`[data-accion="${id}-sigue"]`).disabled = true;
        };
        ACC[id] = b => {
            if (lista) return;
            lista = b.dataset.v === casos[i][1];
            $$('.pest', b.closest('.pestanas')).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
            mostrar(`#${id}-texto`, lista ? `<b>Eso es.</b> ${casos[i][2]}` : `<b>Todavía no.</b> Pista: ${casos[i][3]}`).classList.toggle('alerta', !lista);
            if (lista && i === casos.length - 1) descubrir(id, b);
            else $(`[data-accion="${id}-sigue"]`).disabled = !lista;
        };
        ACC[id + '-sigue'] = () => { if (lista && i < casos.length - 1) { i++; ver(); } };
        return ver;
    };

    /** Pregunta de cada descubrimiento: [texto, opciones, correcta, por qué, pista]. */
    const PREGUNTAS = {
        cap: ['Dos taquillas venden sillas numeradas y se corta la red. Una silla no se puede vender dos veces. ¿Qué prefieres?', ['Disponibilidad', 'Consistencia', 'Las dos a la vez'], 1, 'es mejor que una taquilla espere a que venda una silla que ya no está libre.', '¿qué es peor: no responder o responder con un dato viejo?'],
        doc: ['Un pedido tiene tres líneas. ¿Qué deja $unwind?', ['Un documento con la suma', 'Un documento sin la lista', 'Tres documentos, uno por línea'], 2, 'separa la lista para que después puedas agrupar y sumar por producto.', '«unwind» significa desenrollar la lista.'],
        columnas: ['Ahora necesitas consultar las ventas por ciudad. ¿Qué haces en Cassandra?', ['Crear otra tabla con la ciudad como clave', 'Filtrar por ciudad en la misma tabla', 'Hacer un JOIN con clientes'], 0, 'en Cassandra se diseña una tabla para cada pregunta.', '¿qué respondió cuando buscaste por vendedor?'],
        grafo: ['¿En cuál caso te ayuda más un grafo que una tabla?', ['Sumar las ventas del mes', 'Guardar la lista de precios', 'Seguir contactos de contactos, sin saber cuántos niveles hay'], 2, 'la pregunta está en las conexiones, y el grafo las recorre sin importar cuántas sean.', 'busca la pregunta en la que hay que pasar de uno a otro.']
    };
    const MISIONES = {
        m1: { fin: '¡Buen diseño! Lo que se lee junto viaja junto.' },
        m2: { fin: '¡Análisis completo! Cada sistema pide algo distinto.' },
        m3: { fin: '¡App en marcha! Usas cada motor solo cuando hace falta.' }
    };

    /* ---------- De cuatro tablas a un documento ---------- */
    const TROZOS = [
        ["  _id: 105,\n  fecha: '2026-03-01',\n  estado: 'Entregado',", () => tabla(['id_pedido', 'fecha', 'estado'], [ ['105', '2026-03-01', 'Entregado']]), 'De la tabla <b>pedidos</b> sale la base del documento.'],
        ["  cliente: {\n    nombre: 'Granero San Pelayo',\n    ciudad: 'San Pelayo' },", () => tabla(['id_cliente', 'nombre', 'ciudad'], [ ['4', 'Granero San Pelayo', 'San Pelayo']]), 'De <b>clientes</b> entra el nombre y la ciudad. Es un objeto dentro de otro.'],
        ["  vendedor: 'Jorge Lara',", () => tabla(['id_empleado', 'nombre'], [ ['4', 'Jorge Lara']]), 'De <b>empleados</b> solo hace falta el nombre del vendedor.'],
        ["  lineas: [\n    { producto: 'Queso costeño 1 kg',\n      cantidad: 3, precio: 22000 },\n    { producto: 'Fríjol cargamanto 1 kg',\n      cantidad: 10, precio: 12800 } ]", () => tabla(['producto', 'cantidad', 'precio_unitario'], [ ['Queso costeño 1 kg', 3, 22000], ['Fríjol cargamanto 1 kg', 10, 12800]]), 'De <b>detalle_pedido</b> y <b>productos</b> sale una lista. En una celda no cabría; aquí sí.']
    ];
    const iniciarAgregado = recorrido('agregado', TROZOS.length + 1, i => {
        const fin = i === TROZOS.length;
        $('#agr-doc').innerHTML = `<pre class="codigo chico"><code>{\n${TROZOS.map(([t], k) => `<span class="${fin ? '' : k === i ? 'nuevo' : k > i ? 'falta' : ''}">${pintar(t)}</span>`).join('\n')}\n}</code></pre>`;
        if (fin) mostrar('#agr-tabla', datosCaja([ ['Tablas que lees', '5 → 1'], ['Uniones (JOIN)', '4 → 0']]));
        else mostrar('#agr-tabla', TROZOS[i][1]());
        mostrar('#agr-texto', fin ? '<b>Listo.</b> Con una sola lectura tienes todo. El precio: si la tienda cambia de nombre, hay que corregirlo en <b>todos</b> sus pedidos.' : TROZOS[i][2]);
    });
    const datosCaja = p => `<div class="contadores dos-col">${datos(p)}</div>`;

    /* ---------- Teorema CAP ---------- */
    const CAP = {
        c: [ [ ['Montería', 'lista', 'quedan 75'], ['Red cortada', 'mala', 'no se pueden avisar'], ['Lorica', 'mala', 'no responde']], 'Lorica contesta: <b>«ahora no puedo responder»</b>. Prefiere callar antes que dar un dato viejo. Es lo que quieres para el saldo de una cuenta.', 1],
        a: [ [ ['Montería', 'lista', 'quedan 75'], ['Red cortada', 'mala', 'no se pueden avisar'], ['Lorica', 'viva', 'quedan 80']], 'Lorica responde, pero con <b>un dato viejo</b>. Para un contador de visitas no importa. Para el inventario, puedes vender lo que ya no tienes.', 1],
        e: [ [ ['Montería', 'lista', 'quedan 75'], ['Red conectada', 'lista', 'se ponen al día'], ['Lorica', 'lista', 'quedan 75']], 'Las dos copias vuelven a coincidir. Se llama <b>consistencia eventual</b>: por un rato pueden diferir, pero al final quedan iguales.']
    };
    const iniciarCap = explorar('cap', Object.keys(CAP), v => {
        const [cajas, texto, alerta] = CAP[v];
        $('#cap-flujo').innerHTML = flujo(cajas.map(([t, e, n]) => caja(t, e, n)));
        mostrar('#cap-texto', texto).classList.toggle('alerta', !!alerta);
    });

    /* ---------- MongoDB y JSONB ---------- */
    const DOC = {
        ciudad: ["db.pedidos.find(\n  { 'cliente.ciudad': 'Cereté' },\n  { estado: 1,\n    'cliente.nombre': 1 }\n)", "SELECT id_pedido, doc->>'estado',\n  doc->'cliente'->>'nombre'\nFROM pedidos_doc\nWHERE doc->'cliente'->>'ciudad'\n  = 'Cereté';", ['pedido', 'cliente', 'estado'], [ ['104', 'Autoservicio Cereté', 'Entregado'], ['107', 'Autoservicio Cereté', 'Cancelado']], 'En MongoDB un punto entra al objeto. En PostgreSQL se entra con <code>-></code>, y <code>->></code> entrega el texto.'],
        cafe: ["db.pedidos.find(\n  { 'lineas.producto':\n      'Café molido 500 g' },\n  { vendedor: 1 }\n)", "SELECT id_pedido, doc->>'vendedor'\nFROM pedidos_doc\nWHERE doc @> '{\"lineas\": [\n  {\"producto\": \"Café molido 500 g\"}\n]}';", ['pedido', 'vendedor'], [ ['102', 'Camila Ríos'], ['106', 'Sofía Mendoza']], 'Buscaste <b>dentro de una lista</b>, sin JOIN. El símbolo <code>@></code> significa «contiene». Un índice GIN lo hace rápido.'],
        unidades: ["db.pedidos.aggregate([\n  { $match: { estado: 'Entregado' } },\n  { $unwind: '$lineas' },\n  { $group: { _id: '$lineas.producto',\n     unidades: { $sum: '$lineas.cantidad' } } },\n  { $sort: { unidades: -1 } },\n  { $limit: 3 } ])", "SELECT l->>'producto' AS producto,\n  SUM((l->>'cantidad')::int) AS unidades\nFROM pedidos_doc,\n  jsonb_array_elements(doc->'lineas') AS l\nWHERE doc->>'estado' = 'Entregado'\nGROUP BY 1\nORDER BY 2 DESC LIMIT 3;", ['producto', 'unidades'], [ ['Gaseosa 1.5 L', 60], ['Arroz 5 kg', 33], ['Panela x4', 20]], '<code>$unwind</code> <b>desenrolla</b> la lista: deja un documento por cada línea. En PostgreSQL lo hace <code>jsonb_array_elements</code>.'],
        campo: ["db.pedidos.updateOne(\n  { _id: 110 },\n  { $set: { entrega: {\n      tipo: 'domicilio' } } }\n)", "UPDATE pedidos_doc\nSET doc = doc || '{\"entrega\":\n  {\"tipo\": \"domicilio\"}}'\nWHERE id_pedido = 110;", ['pedido', '¿tiene entrega?'], [ ['109', 'No'], ['110', 'Sí: domicilio']], 'Solo el pedido 110 tiene ese dato, sin cambiar los demás. Ojo: «sin esquema» <b>no significa sin diseño</b>. Alguien debe acordar los nombres.']
    };
    const iniciarDoc = explorar('doc', Object.keys(DOC), v => {
        const [m, p, cols, filas, texto] = DOC[v];
        mostrar('#doc-mongo', pre(m, 'mini')); mostrar('#doc-pg', pre(p, 'mini'));
        mostrar('#doc-tabla', tabla(cols, filas)); mostrar('#doc-texto', texto);
    });

    /* ---------- Redis ---------- */
    const CLAVE = [
        ['SET stock:3 68\nGET stock:3', 'OK\n"68"', [ ['stock:3', '68']], 'Guardas un valor con un nombre y lo lees con ese mismo nombre. El 68 es solo un ejemplo.'],
        ['DECRBY stock:3 5', '(integer) 63', [ ['stock:3', '63']], 'Se vendieron 5. Resta y guarda en <b>un solo paso</b>: si dos personas lo hacen a la vez, no se pierde ninguna venta.'],
        ['SET sesion:camila "token-a81f9c" EX 1800\nTTL sesion:camila', 'OK\n(integer) 1800', [ ['stock:3', '63'], ['sesion:camila', 'token-a81f9c (vence en 30 min)']], 'La sesión de Camila tiene <b>vencimiento</b>: 1.800 segundos. <code>TTL</code> dice cuánto le queda.'],
        ['HSET carrito:6 3 12 8 2\nHGETALL carrito:6', '(integer) 2\n1) "3"   2) "12"\n3) "8"   4) "2"', [ ['stock:3', '63'], ['sesion:camila', 'token-a81f9c'], ['carrito:6', 'producto 3: 12 · producto 8: 2']], 'Un casillero puede guardar <b>varios datos</b>. Este es el carrito de la tienda 6.'],
        ['INCR visitas:2026-12-14', '(integer) 1', [ ['stock:3', '63'], ['sesion:camila', 'token-a81f9c'], ['carrito:6', 'producto 3: 12 · producto 8: 2'], ['visitas:2026-12-14', '1']], 'Un contador que aguanta miles de visitas a la vez.'],
        ['GET sesion:camila\n-- 30 minutos después', '(nil)', [ ['stock:3', '63'], ['carrito:6', 'producto 3: 12 · producto 8: 2'], ['visitas:2026-12-14', '1']], 'La sesión <b>se borró sola</b>. El límite: no puedes preguntar «¿qué carritos tienen arroz?». Solo abres casilleros por su nombre.']
    ];
    const iniciarClave = recorrido('clave', CLAVE.length, i => {
        const [c, sale, filas, texto] = CLAVE[i];
        mostrar('#cla-codigo', pre(c)); mostrar('#cla-consola', sale.replace(/"/g, '&quot;'));
        $('#cla-tabla').innerHTML = tabla(['clave', 'valor'], filas);
        mostrar('#cla-texto', texto);
    });

    /* ---------- Cassandra ---------- */
    const COLUMNAS = {
        cliente: ["SELECT fecha, id_pedido, vendedor, total\nFROM ventas_por_cliente\nWHERE id_cliente = 1;\n\n-- PRIMARY KEY\n--   ((id_cliente), fecha, id_pedido)", () => tabla(['fecha', 'id_pedido', 'vendedor', 'total'], [ ['2026-03-15', '108', 'Sofía Mendoza', 333600], ['2026-02-10', '103', 'Jorge Lara', 535500], ['2026-02-03', '101', 'Camila Ríos', 479800]]), 'Todas las ventas de un cliente están <b>juntas, en el mismo servidor</b>, y ya ordenadas de la más nueva a la más vieja. Por eso responde tan rápido.'],
        error: ["SELECT *\nFROM ventas_por_cliente\nWHERE vendedor = 'Jorge Lara';", () => '<pre class="consola corta"><span class="error">InvalidRequest: Cannot execute this\nquery as it might involve data filtering\nand thus may have unpredictable\nperformance…</span></pre>', 'Se niega. El vendedor no es la clave, así que tendría que revisar <b>todos los servidores</b>. En esta tabla solo se pregunta por cliente.', 1],
        vendedor: ["CREATE TABLE ventas_por_vendedor (\n  id_vendedor int, fecha date,\n  id_pedido int, id_cliente int,\n  total decimal,\n  PRIMARY KEY ((id_vendedor),\n    fecha, id_pedido)\n) WITH CLUSTERING ORDER BY\n  (fecha DESC, id_pedido ASC);\n\nSELECT fecha, id_pedido, total\nFROM ventas_por_vendedor\nWHERE id_vendedor = 4;", () => tabla(['fecha', 'id_pedido', 'total'], [ ['2026-03-20', '109', 133600], ['2026-03-01', '105', 194000], ['2026-02-10', '103', 535500]]), 'Otra pregunta, <b>otra tabla</b>. Cada venta se guarda dos veces, y la aplicación debe escribir en ambas. Aquí repetir datos es normal.']
    };
    const iniciarColumnas = explorar('columnas', Object.keys(COLUMNAS), v => {
        const [c, sale, texto, alerta] = COLUMNAS[v];
        mostrar('#col-codigo', pre(c)); mostrar('#col-sale', sale());
        mostrar('#col-texto', texto).classList.toggle('alerta', !!alerta);
    });

    /* ---------- Grafo ---------- */
    const NODOS = { laura: ['Laura', 260, 28], andres: ['Andrés', 260, 118], camila: ['Camila', 80, 208], jorge: ['Jorge', 260, 208], sofia: ['Sofía', 440, 208], esquina: ['Tienda La Esquina', 260, 306] };
    const FLECHAS = [ ['andres', 'laura', 'REPORTA_A'], ['camila', 'andres'], ['jorge', 'andres'], ['sofia', 'andres'], ['camila', 'esquina', '101'], ['jorge', 'esquina', '103'], ['sofia', 'esquina', '108']];
    const dibujar = (nodos, flechas) => `<svg class="grafo" viewBox="0 0 520 336" role="img" aria-label="Grafo: Camila, Jorge y Sofía reportan a Andrés; Andrés reporta a Laura; los tres vendedores atendieron la Tienda La Esquina">
        <defs><marker id="punta" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#15803d"/></marker></defs>
        ${FLECHAS.map(([a, b, t], k) => {
            const [, x1, y1] = NODOS[a], [, x2, y2] = NODOS[b], s = Math.sign(y2 - y1), ya = y1 + 18 * s, yb = y2 - 20 * s;
            const x = x1 + (x2 - x1) * .78;
            return `<g class="${flechas.includes(k) ? 'vivo' : ''}"><line x1="${x1}" y1="${ya}" x2="${x}" y2="${yb}" marker-end="url(#punta)"/>${t ? `<text class="rel" x="${(x1 + x) / 2 + (t.length > 4 ? 48 : x1 > 260 ? 22 : x1 < 260 ? -22 : 20)}" y="${(ya + yb) / 2 + 6}">${t}</text>` : ''}</g>`;
        }).join('')}
        ${Object.entries(NODOS).map(([id, [t, x, y]]) => { const w = t.length > 8 ? 190 : 104; return `<g class="${nodos.includes(id) ? 'vivo' : ''}"><rect x="${x - w / 2}" y="${y - 18}" width="${w}" height="36" rx="18"/><text x="${x}" y="${y + 6}">${t}</text></g>`; }).join('')}
    </svg>`;
    const CYPHER = "MATCH (:Empleado {nombre: 'Camila Ríos'})\n  -[:REPORTA_A*]->(jefe)\nRETURN jefe.nombre, jefe.cargo;";
    const JEFES = () => tabla(['jefe', 'cargo'], [ ['Andrés Díaz', 'Jefe de ventas'], ['Laura Petro', 'Gerente']]);
    const GRAFO = {
        jefes: [ ['camila', 'andres', 'laura'], [0, 1], CYPHER, JEFES, 'El asterisco <code>*</code> dice «sigue esa flecha <b>las veces que haga falta</b>». No importa si hay dos jefes o veinte.'],
        tienda: [ ['camila', 'jorge', 'sofia', 'esquina'], [4, 5, 6], "MATCH (v:Empleado)-[a:ATENDIO]->\n  (:Cliente {nombre: 'Tienda La Esquina'})\nRETURN v.nombre, a.pedido\nORDER BY a.fecha;", () => tabla(['vendedor', 'pedido'], [ ['Camila Ríos', '101'], ['Jorge Lara', '103'], ['Sofía Mendoza', '108']]), 'Las flechas también <b>guardan datos</b>: el número del pedido y la fecha.'],
        sql: [ ['camila', 'andres', 'laura'], [0, 1], "WITH RECURSIVE jefes AS (\n  SELECT id_jefe FROM empleados\n  WHERE nombre = 'Camila Ríos'\n  UNION ALL\n  SELECT e.id_jefe FROM empleados e\n  JOIN jefes j ON e.id_empleado = j.id_jefe\n)\nSELECT e.nombre, e.cargo FROM jefes j\nJOIN empleados e\n  ON e.id_empleado = j.id_jefe;", JEFES, 'Mismo resultado, con una consulta recursiva. Con pocos niveles, SQL basta. Cuando <b>casi todo son conexiones</b>, el grafo gana.']
    };
    const iniciarGrafo = explorar('grafo', Object.keys(GRAFO), v => {
        const [n, f, c, t, texto] = GRAFO[v];
        $('#gra-dibujo').innerHTML = dibujar(n, f);
        mostrar('#gra-codigo', pre(c, 'mini')); mostrar('#gra-tabla', t()); mostrar('#gra-texto', texto);
    });

    /* ---------- Elegir el modelo ---------- */
    const iniciarElegir = decision('elegir', [
        ['Facturas y pagos: todo debe cuadrar, siempre.', 'rel', 'Necesitas transacciones y reglas estrictas. Las tablas siguen siendo la mejor opción.', 'piensa en ACID.'],
        ['Un catálogo donde cada tipo de producto tiene datos diferentes.', 'doc', 'Cada documento puede tener sus propios campos.', 'un celular y un queso no se describen igual.'],
        ['Guardar la sesión de cada usuario y que venza sola en 30 minutos.', 'cla', 'Se lee por una clave y tiene vencimiento automático.', 'recuerda los casilleros.'],
        ['La ubicación de cada camión, cada 10 segundos, durante años.', 'col', 'Son escrituras sin parar, agrupadas por camión y ordenadas por fecha.', 'siempre preguntarás por un camión y sus fechas.'],
        ['«Las tiendas parecidas a la tuya también compraron…»', 'gra', 'La respuesta está en las conexiones entre tiendas y productos.', 'importa quién se conecta con quién.']
    ]);

    /* =====================================================
       EVALUACIÓN
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Qué significa NoSQL?', opciones: ['Que SQL está prohibido', 'No solo SQL: otras formas de guardar datos', 'Que no hay que diseñar nada', 'Una versión nueva de PostgreSQL'], correcta: 1, bien: 'Son varios modelos que complementan al relacional.', mal: 'No reemplaza a SQL, lo complementa.', objetivo: 'o1' },
        { pregunta: 'Publicas una foto y tu amiga la ve dos segundos después que otra persona. ¿Cómo se llama eso?', opciones: ['Consistencia eventual', 'Pérdida de datos', 'Inyección SQL', 'Clave foránea'], correcta: 0, bien: 'Las copias tardan un momento en quedar iguales.', mal: 'El dato no se perdió: solo llegó un poco después a otra copia.', objetivo: 'o1' },
        { pregunta: 'Se corta la red entre dos sedes del banco. El sistema prefiere no mostrar el saldo a mostrar uno viejo. ¿Qué eligió?', opciones: ['Disponibilidad', 'Velocidad', 'Consistencia', 'Vencimiento'], correcta: 2, bien: 'Prefiere no responder a responder mal.', mal: '¿Qué cuida: responder siempre o responder con el dato correcto?', objetivo: 'o1' },
        { pregunta: 'En MongoDB, la etapa que separa una lista y deja un documento por cada elemento es ___.', respuesta: ['$unwind', 'unwind'], bien: 'Desenrolla la lista, y después puedes agrupar.', mal: 'En inglés significa «desenrollar».', objetivo: 'o2' },
        { pregunta: 'En Redis guardas un carrito con la clave carrito:6. ¿Cómo lo encuentras?', opciones: ['Buscando los que tienen arroz', 'Con un JOIN', 'Recorriendo sus amigos', 'Con su clave exacta'], correcta: 3, bien: 'Es rapidísimo, pero solo se entra por la clave.', mal: 'Es como un casillero: necesitas su nombre.', objetivo: 'o2' },
        { pregunta: 'En Cassandra necesitas consultar las ventas por cliente y también por vendedor. ¿Qué haces?', opciones: ['Dos tablas, con los datos repetidos', 'Una tabla con dos JOIN', 'Una clave foránea', 'Nada: cualquier columna sirve'], correcta: 0, bien: 'Se diseña una tabla para cada pregunta.', mal: 'Allí no hay JOIN, y solo se busca por la clave.', objetivo: 'o2' },
        { pregunta: 'Una app quiere sugerirte amigos de tus amigos. ¿Qué modelo le queda mejor?', opciones: ['Clave-valor', 'Grafos', 'Columnas anchas', 'Una hoja de cálculo'], correcta: 1, bien: 'La pregunta es sobre las conexiones entre personas.', mal: 'Fíjate en que hay que pasar de una persona a otra y a otra.', objetivo: 'o3' },
        { pregunta: 'Una tienda pequeña va a empezar su sistema. Lo maneja una sola persona. ¿Qué le recomiendas?', opciones: ['Cinco motores distintos', 'MongoDB, porque es más moderno', 'Cassandra en tres servidores', 'Un PostgreSQL, con JSONB si hace falta'], correcta: 3, bien: 'Es más fácil de cuidar y alcanza de sobra.', mal: 'Piensa en quién va a mantener todo eso.', objetivo: 'o3' }
    ];

    ova.arrancar({
        animaciones: { portada },
        acciones: { comprobar, responder, ...ACC },
        alClic,
        alIniciar: () => [iniciarAgregado, iniciarCap, iniciarDoc, iniciarClave, iniciarColumnas, iniciarGrafo, iniciarElegir].forEach(f => f()),
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Excelente! Ya sabes qué forma le queda a cada dato.' } }
    });
})();
