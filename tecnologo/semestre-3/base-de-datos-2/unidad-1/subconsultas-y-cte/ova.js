/* =========================================================
   OVA Subconsultas y expresiones de tabla comunes (CTE)
   Bases de Datos II · Unidad 1 · Familia Laboratorio de código
   El motor común (comun/motor.js) se encarga de la navegación, el
   progreso, las insignias y la evaluación. Aquí va lo propio del tema.
   Los resultados salen de recursos/bd_distribuidora_sinu.sql.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-bd2-subconsultas-y-cte-v1',
        xpMax: 180,
        descubrimientos: ['dentro', 'correlacionada', 'lugares', 'trampa', 'receta', 'organigrama'],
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
            const ok = limpio(c.dataset.ok) === limpio(c.value);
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


    /** Pregunta de cada descubrimiento: [texto, opciones, correcta, por qué, pista]. */
    const PREGUNTAS = {
        dentro: ['¿Qué debe entregar la subconsulta para poder escribir stock < (…)?', ['Una lista de valores', 'Una tabla con varias columnas', 'Un solo valor'], 2, 'el signo < compara contra un único valor. Si la subconsulta devolviera varias filas, daría error.', 'mira qué entregó el paso 1.'],
        lugares: ['Quieres saber cuántos productos distintos trae, en promedio, cada pedido. ¿Dónde va la subconsulta que cuenta los productos de cada pedido?', ['En FROM', 'En WHERE', 'En SELECT'], 0, 'primero armas una tabla con un conteo por pedido y después promedias sus filas.', 'se parece al ticket promedio: primero un resultado por pedido.'],
        trampa: ['Ahora todos los productos tienen categoría y no hay ningún NULL. ¿Qué devuelve la primera consulta, con NOT IN?', ['Cero filas', 'Mascotas', 'Un error'], 1, 'el problema no era NOT IN, sino el NULL en la lista. NOT EXISTS funciona en los dos casos.', 'sin NULL, ninguna comparación queda en «desconocido».'],
        receta: ['¿Qué ganas al pasar de la consulta anidada a la CTE?', ['Un resultado distinto', 'Una tabla que queda guardada', 'No repetir el mismo bloque'], 2, 'cada paso se escribe una vez y tiene nombre. La CTE existe solo mientras corre la consulta.', 'cuenta cuántas veces aparece el mismo bloque en la versión anidada.']
    };
    const MISIONES = {
        m1: { fin: '¡Los tres caminos llegan a la Vela aromática! Si puede haber NULL, confía en NOT EXISTS.' },
        m2: { fin: '¡Bien comparado! Sobre el promedio están Jorge y Sofía. Con poco stock: Queso, Fríjol, Café y Detergente.' },
        m3: { partes: 2, fin: '¡Reporte listo! Oro: La Esquina (46,2 % de las ventas) y El Sinú. Plata: Cereté. Bronce: los otros cuatro.' }
    };
    const pre = sql => `<pre class="codigo chico"><code>${pintar(sql)}</code></pre>`;
    const datos = pares => pares.map(([t, n]) => `<div class="traza-dato"><span>${t}</span><b>${n}</b></div>`).join('');

    /* ---------- Subconsulta escalar ---------- */
    const STOCK = [ ['Queso costeño 1 kg', 40], ['Suero atollabuey 500 g', 60], ['Arroz 5 kg', 80], ['Fríjol cargamanto 1 kg', 35], ['Café molido 500 g', 50],
        ['Gaseosa 1.5 L', 120], ['Jabón en barra x3', 70], ['Detergente 2 kg', 25], ['Panela x4', 90], ['Vela aromática', 15]];
    const DENTRO = {
        1: ['SELECT AVG(stock)\nFROM productos;\n-- resultado: 58.5', 'La consulta de adentro puede correr sola. Suma 585 unidades, divide entre 10 y entrega <b>un solo valor</b>: 58,5.', () => ''],
        2: ['SELECT nombre, stock\nFROM productos\nWHERE stock < (58.5);', 'El paréntesis se cambia por su resultado. Se calcula una vez y sirve para todas las filas.', () => ''],
        3: ['SELECT nombre, stock\nFROM productos\nWHERE stock < (SELECT AVG(stock)\n               FROM productos);', 'Quedan <b>5 productos</b> por reponer. Con <code>WHERE stock &lt; AVG(stock)</code> habría fallado: WHERE no acepta agregados.', f => f[1] < 58.5 ? 'ojo' : 'fuera']
    };
    function pintarDentro(v) {
        const [sql, texto, clase] = DENTRO[v];
        mostrar('#den-codigo', pre(sql)); mostrar('#den-texto', texto);
        $('#den-tabla').innerHTML = tabla(['nombre', 'stock'], STOCK, { clase, vivas: v === '1' ? [1] : [] });
    }

    /* ---------- Correlacionada, fila por fila ---------- */
    const PRECIOS = [ ['Queso', 1, 22000, 15750], ['Suero', 1, 9500, 15750], ['Arroz', 2, 24500, 15233], ['Fríjol', 2, 12800, 15233], ['Café', 3, 18900, 12050],
        ['Gaseosa', 3, 5200, 12050], ['Jabón', 4, 7600, 14300], ['Detergente', 4, 21000, 14300], ['Panela', 2, 8400, 15233], ['Vela', null, 6500, null]];
    let cor = 0;
    function pintarCorrelacion() {
        $('#cor-tabla').innerHTML = tabla(['nombre', 'categoría', 'precio', 'promedio', '¿pasa?'], PRECIOS.map(([n, c, p, m], i) => [n, c === null ? null : String(c), p, i < cor ? (m === null ? null : m) : '…', i < cor ? (m !== null && p > m ? 'sí' : 'no') : '…']),
            { clase: (f, i) => i === cor - 1 ? 'ojo' : f[4] === 'sí' ? 'viva' : '' });
        $('#cor-cuentas').innerHTML = datos([ ['Veces que corre esta', cor], ['Si fuera simple', cor ? 1 : 0]]);
        const f = PRECIOS[cor - 1];
        $('#cor-texto').innerHTML = !f ? 'Pulsa <b>Siguiente fila</b>: el motor toma un producto y calcula el promedio de su categoría.'
            : f[1] === null ? '<b>La Vela no tiene categoría.</b> Nada es igual a NULL, el promedio queda en NULL y la fila se descarta. Fueron 10 filas y 10 cálculos: así lo entiendes tú; el motor suele encontrar un atajo.'
                : `<b>${f[0]}</b>: categoría ${f[1]}, promedio ${numero(f[3])}. ${f[2] > f[3] ? 'Cuesta más: se queda.' : 'No lo supera: se va.'}`;
        $('[data-accion="correlacion"]').disabled = cor === PRECIOS.length;
    }
    function correlacion(b) {
        if (cor < PRECIOS.length) cor++;
        pintarCorrelacion();
        if (cor === PRECIOS.length) descubrir('correlacionada', b);
    }

    /* ---------- WHERE, FROM y SELECT ---------- */
    const LUGARES = {
        WHERE: ['Devuelve una lista', 'SELECT nombre, ciudad\nFROM clientes\nWHERE id_cliente IN (\n  SELECT p.id_cliente\n  FROM pedidos p\n  JOIN detalle_pedido d ON d.id_pedido = p.id_pedido\n  JOIN productos pr ON pr.id_producto = d.id_producto\n  WHERE pr.id_categoria = 1);  -- Lácteos',
            'IN pregunta «¿está en la lista?». El Sinú compró lácteos en dos pedidos y aun así sale una sola vez. Con JOIN saldría repetido.',
            () => tabla(['nombre', 'ciudad'], [ ['Granero San Pelayo', 'San Pelayo'], ['Minimercado El Sinú', 'Montería'], ['Tienda Doña Ana', 'Lorica'], ['Tienda La Esquina', 'Montería']], { extra: 'grande' })],
        FROM: ['Devuelve una tabla', "SELECT ROUND(AVG(total), 0) AS ticket_promedio,\n       MAX(total) AS pedido_mayor\nFROM (\n  SELECT d.id_pedido,\n         SUM(d.cantidad * d.precio_unitario) AS total\n  FROM detalle_pedido d\n  JOIN pedidos p ON p.id_pedido = d.id_pedido\n  WHERE p.estado = 'Entregado'\n  GROUP BY d.id_pedido\n) AS t;",
            'Primero un total por pedido, después el promedio de esos totales. La tabla de adentro necesita un alias: aquí es <b>t</b>.',
            () => tabla(['ticket_promedio', 'pedido_mayor'], [ [339243, 535500]], { extra: 'grande' })],
        SELECT: ['Devuelve un valor por fila', 'SELECT c.nombre,\n  (SELECT COUNT(*)\n   FROM pedidos p\n   WHERE p.id_cliente = c.id_cliente) AS num_pedidos\nFROM clientes c\nORDER BY num_pedidos DESC, c.nombre;',
            'Agrega una columna calculada. Los que no han comprado aparecen con 0 sin necesidad de LEFT JOIN.',
            () => tabla(['nombre', 'num_pedidos'], [ ['Minimercado El Sinú', 3], ['Tienda La Esquina', 3], ['Autoservicio Cereté', 2], ['Granero San Pelayo', 1], ['Tienda Doña Ana', 1], ['Supermercado Sahagún', 0], ['Tienda El Porvenir', 0]])]
    };
    function pintarLugar(v) {
        const [tipo, sql, texto, t] = LUGARES[v];
        $('#lug-tipo').textContent = tipo;
        mostrar('#lug-codigo', pre(sql)); mostrar('#lug-texto', texto); mostrar('#lug-tabla', t());
    }

    /* ---------- ANY y ALL ---------- */
    const COSTOS = [ ['Arroz 5 kg', 24500], ['Queso costeño 1 kg', 22000], ['Detergente 2 kg', 21000], ['Café molido 500 g', 18900], ['Fríjol cargamanto 1 kg', 12800],
        ['Suero atollabuey 500 g', 9500], ['Panela x4', 8400], ['Jabón en barra x3', 7600], ['Vela aromática', 6500], ['Gaseosa 1.5 L', 5200]];
    const LISTA = {
        ALL: [22000, '<b>Mayor que todos</b> los de la lista: basta con superar el máximo, $22.000. Solo queda el Arroz.'],
        ANY: [9500, '<b>Mayor que al menos uno</b>: basta con superar el mínimo, $9.500. Quedan 5 productos.']
    };
    function pintarLista(v) {
        mostrar('#lis-codigo', pre(`SELECT nombre, precio\nFROM productos\nWHERE precio > ${v} (\n  SELECT precio\n  FROM productos\n  WHERE id_categoria = 1);  -- Lácteos`));
        mostrar('#lis-texto', LISTA[v][1]);
        mostrar('#lis-tabla', tabla(['nombre', 'precio'], COSTOS, { clase: f => f[1] > LISTA[v][0] ? 'ojo' : 'fuera' }));
    }

    /* ---------- NOT IN y NULL ---------- */
    const COMPARA = (conNull) => [ ['5 <> 1', 'verdadero'], ['5 <> 2', 'verdadero'], ['5 <> 3', 'verdadero'], ['5 <> 4', 'verdadero']].concat(conNull ? [ ['5 <> NULL', 'desconocido']] : []);
    const TRAMPA = {
        notin: ['SELECT nombre FROM categorias\nWHERE id_categoria NOT IN (\n  SELECT id_categoria FROM productos);', [], COMPARA(true),
            '<b>Cero filas.</b> La Vela tiene categoría NULL, y basta un «desconocido» para que la condición completa no sea verdadera. La consulta no da error: solo te miente.'],
        filtrada: ['SELECT nombre FROM categorias\nWHERE id_categoria NOT IN (\n  SELECT id_categoria FROM productos\n  WHERE id_categoria IS NOT NULL);', [ ['Mascotas']], COMPARA(false),
            '<b>Aparece Mascotas.</b> Funciona, mientras no olvides el filtro de los NULL.'],
        exists: ['SELECT ca.nombre FROM categorias ca\nWHERE NOT EXISTS (\n  SELECT 1 FROM productos pr\n  WHERE pr.id_categoria = ca.id_categoria);', [ ['Mascotas']], [ ['¿algún producto con categoría 5?', 'ninguno']],
            '<b>La más segura.</b> Solo pregunta si existe una pareja. El NULL de la Vela no coincide con nadie y no estorba.']
    };
    function pintarTrampa(v) {
        const [sql, filas, pasos, texto] = TRAMPA[v];
        mostrar('#tra-codigo', pre(sql));
        mostrar('#tra-tabla', tabla(['nombre'], filas.length ? filas : [ ['(0 filas)']], { extra: 'grande', clase: () => filas.length ? 'viva' : 'ojo' }));
        mostrar('#tra-pasos', tabla(['para Mascotas (5)', 'resultado'], pasos, { extra: 'grande', clase: f => f[1] === 'desconocido' ? 'ojo' : '' }));
        mostrar('#tra-texto', texto).classList.toggle('alerta', v === 'notin');
    }

    /* ---------- De anidada a CTE ---------- */
    const CIUDADES = [ ['Montería', 1684700], ['Cereté', 362400], ['San Pelayo', 194000], ['Lorica', 133600]];
    const CTE = ['WITH ventas_ciudad AS (', '  SELECT c.ciudad, SUM(d.cantidad * d.precio_unitario) AS total', '  FROM clientes c', '  JOIN pedidos p ON p.id_cliente = c.id_cliente', '  JOIN detalle_pedido d ON d.id_pedido = p.id_pedido', "  WHERE p.estado = 'Entregado'", '  GROUP BY c.ciudad', '),', 'promedio AS (', '  SELECT AVG(total) AS valor FROM ventas_ciudad', ')', 'SELECT v.ciudad, v.total', 'FROM ventas_ciudad v CROSS JOIN promedio p', 'WHERE v.total > p.valor;'];
    const RUSA = "SELECT v.ciudad, v.total\nFROM (SELECT c.ciudad, SUM(d.cantidad * d.precio_unitario) AS total\n      FROM clientes c JOIN pedidos p ON p.id_cliente = c.id_cliente\n      JOIN detalle_pedido d ON d.id_pedido = p.id_pedido\n      WHERE p.estado = 'Entregado' GROUP BY c.ciudad) v\nWHERE v.total > (\n  SELECT AVG(t.total)\n  FROM (SELECT SUM(d.cantidad * d.precio_unitario) AS total\n        FROM clientes c JOIN pedidos p ON p.id_cliente = c.id_cliente\n        JOIN detalle_pedido d ON d.id_pedido = p.id_pedido\n        WHERE p.estado = 'Entregado' GROUP BY c.ciudad) t);";
    const RECETA = {
        rusa: [null, 'Funciona, pero el mismo bloque está <b>escrito dos veces</b> y se lee desde el paréntesis más interno. Si cambia una regla, debes corregir las dos copias.', () => tabla(['ciudad', 'total'], CIUDADES.slice(0, 1), { extra: 'grande' })],
        p1: [ [0, 1, 2, 3, 4, 5, 6, 7], '<b>Paso 1.</b> Le pones nombre al primer resultado: <code>ventas_ciudad</code>. Puedes ejecutarlo solo para revisarlo.', () => tabla(['ciudad', 'total'], CIUDADES, { extra: 'grande' })],
        p2: [ [8, 9, 10], '<b>Paso 2.</b> <code>promedio</code> usa el paso anterior como si fuera una tabla. Tiene una sola fila.', () => tabla(['valor'], [ [593675]], { extra: 'grande' })],
        fin: [ [11, 12, 13], '<b>Respuesta.</b> Solo Montería supera el promedio. Se lee de arriba abajo y nada se repite.', () => tabla(['ciudad', 'total'], CIUDADES, { extra: 'grande', clase: f => f[1] > 593675 ? 'ojo' : 'fuera' })]
    };
    function pintarReceta(v) {
        const [activas, texto, t] = RECETA[v];
        mostrar('#rec-codigo', activas ? `<pre class="codigo chico"><code>${CTE.map((l, i) => `<span class="linea ${activas.includes(i) ? 'activa' : ''}">${pintar(l)}</span>`).join('')}</code></pre>` : `<pre class="codigo mini"><code>${pintar(RUSA)}</code></pre>`);
        mostrar('#rec-texto', texto); mostrar('#rec-tabla', t());
    }

    /* ---------- CTE recursiva ---------- */
    const PISOS = [ [ ['Laura Petro', 'Gerente']], [ ['Andrés Díaz', 'Jefe: Laura'], ['Mario Ortega', 'Jefe: Laura']], [ ['Camila Ríos', 'Jefe: Andrés'], ['Jorge Lara', 'Jefe: Andrés'], ['Sofía Mendoza', 'Jefe: Andrés']]];
    const CICLOS = ['Todavía no hay filas. Pulsa <b>Siguiente ciclo</b> para ejecutar el caso base.',
        '<b>Caso base: 1 fila.</b> Empieza por quien no tiene jefe.', '<b>Ciclo 2: 2 filas.</b> ¿Quién tiene a Laura como jefa? Andrés y Mario.',
        '<b>Ciclo 3: 3 filas.</b> ¿Quién depende de Andrés o de Mario? Los tres vendedores, todos de Andrés.', '<b>Ciclo 4: 0 filas.</b> Nadie depende de un vendedor. Como no llega nadie nuevo, la recursión se detiene: 6 filas en total.'];
    let ciclo = 0;
    function pintarOrganigrama() {
        $('#org-texto').innerHTML = CICLOS[ciclo];
        $('#org-arbol').innerHTML = PISOS.map((p, i) => `<div class="piso ${i === ciclo - 1 ? 'nuevo' : ''}">${i < ciclo ? p.map(([n, d]) => `<div class="persona"><b>${n}</b><small>Nivel ${i + 1} · ${d}</small></div>`).join('') : `<div class="persona espera">Nivel ${i + 1}: aún vacío</div>`}</div>`).join('');
        if (ciclo && ciclo < 4) gsap.fromTo('#org-arbol .nuevo .persona', { y: -24, opacity: 0 }, { y: 0, opacity: 1, duration: .45, stagger: .1 });
        $('[data-accion="organigrama"]').disabled = ciclo === 4;
    }
    function organigrama(b) {
        if (ciclo < 4) ciclo++;
        pintarOrganigrama();
        if (ciclo === 4) descubrir('organigrama', b);
    }

    /* ---------- Serie de días ---------- */
    const DIAS = ['WITH RECURSIVE dias AS (', "  SELECT DATE '2026-02-01' AS dia", '  UNION ALL', '  SELECT dia + 1 FROM dias', "  WHERE dia < DATE '2026-02-28'", ')', 'SELECT dia FROM dias;'];
    const SERIE = {
        base: [ [1], '<b>Caso base.</b> La primera fila la escribes tú: el 1 de febrero.', ['2026-02-01']],
        paso: [ [3], '<b>Cada ciclo</b> toma el último día y le suma 1. Así aparece la fila siguiente.', ['2026-02-01', '2026-02-02', '2026-02-03', '…']],
        fin: [ [4], '<b>La condición de parada.</b> El 28 ya no es menor que el 28, así que no sale otra fila. Son 28 en total. Sin esta línea no terminaría.', ['2026-02-01', '2026-02-02', '…', '2026-02-27', '2026-02-28']]
    };
    function pintarSerie(v) {
        const [activas, texto, dias] = SERIE[v];
        mostrar('#ser-codigo', `<pre class="codigo chico"><code>${DIAS.map((l, i) => `<span class="linea ${activas.includes(i) ? 'activa' : ''}">${pintar(l)}</span>`).join('')}</code></pre>`);
        mostrar('#ser-texto', texto);
        mostrar('#ser-tabla', tabla(['dia'], dias.map(d => [d]), { extra: 'grande' }));
    }

    /* =====================================================
       EVALUACIÓN
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Cómo reconoces una subconsulta correlacionada?', opciones: ['Está escrita dentro del FROM', 'Usa una columna de la consulta de afuera', 'Devuelve siempre una sola fila', 'Empieza con la palabra WITH'], correcta: 1, bien: 'Por eso no puede ejecutarse sola: depende de la fila de afuera.', mal: 'Intenta imaginarla corriendo sola. ¿Qué le faltaría?', objetivo: 'o1' },
        { pregunta: '(SELECT AVG(precio) FROM productos) devuelve una fila con una columna. ¿Qué tipo de resultado es?', opciones: ['De lista', 'De tabla', 'Escalar', 'Recursivo'], correcta: 2, bien: 'Un solo valor: por eso puedes compararlo con > o <.', mal: 'Es un único valor, no una columna con varias filas.', objetivo: 'o1' },
        { pregunta: 'Una subconsulta simple acompaña a una consulta que revisa 10 filas. En teoría, ¿cuántas veces hace falta calcularla?', opciones: ['Una', 'Diez', 'Ninguna', 'Once'], correcta: 0, bien: 'No depende de la fila, así que su resultado sirve para todas.', mal: 'Compara los dos contadores de «¿Simple o correlacionada?».', objetivo: 'o1' },
        { pregunta: 'WHERE x NOT IN (subconsulta) devuelve cero filas y no esperabas eso. ¿Qué revisas primero?', opciones: ['Si la subconsulta devuelve algún NULL', 'Si falta un ORDER BY', 'Si la tabla tiene clave primaria', 'Si la subconsulta tiene un alias'], correcta: 0, bien: 'Un NULL en la lista vuelve desconocida toda la condición.', mal: 'Piensa en la Vela aromática y su categoría.', objetivo: 'o2' },
        { pregunta: '¿Qué operador responde «¿hay al menos un pedido de este cliente?» sin importar qué columnas devuelva la subconsulta?', opciones: ['ALL', 'EXISTS', 'AVG', 'UNION'], correcta: 1, bien: 'EXISTS solo mira si hay filas; por eso se escribe SELECT 1.', mal: 'La pregunta es de existencia, no de comparación.', objetivo: 'o2' },
        { pregunta: 'Los lácteos cuestan 22.000 y 9.500. ¿Qué productos cumplen precio > ALL (precios de los lácteos)?', opciones: ['Los que cuestan más de 9.500', 'Los que cuestan más de 22.000', 'Los que cuestan exactamente 22.000', 'Ninguno, ALL solo admite textos'], correcta: 1, bien: 'Mayor que todos equivale a mayor que el máximo.', mal: 'ALL exige superar a cada valor de la lista, no a uno cualquiera.', objetivo: 'o2' },
        { pregunta: '___ ventas AS (SELECT …) SELECT * FROM ventas;', respuesta: ['WITH', 'with'], bien: 'WITH le pone nombre a un paso para usarlo después.', mal: 'Es la palabra con la que empieza toda CTE.', objetivo: 'o3' },
        { pregunta: '¿Cuándo se detiene una CTE recursiva bien escrita?', opciones: ['Al llegar a 100 filas', 'Cuando la tabla se queda sin índices', 'Cuando un ciclo ya no produce filas nuevas', 'Cuando aparece el primer NULL'], correcta: 2, bien: 'Como en el organigrama: el cuarto ciclo no encontró a nadie.', mal: 'Recuerda qué pasó en el ciclo 4 del organigrama.', objetivo: 'o3' }
    ];

    ova.arrancar({
        animaciones: { portada },
        acciones: {
            comprobar, responder, correlacion, organigrama,
            dentro: b => { presionar(b); pintarDentro(b.dataset.v); visitar('dentro', b.dataset.v, 3, b); },
            'correlacion-otra': () => { cor = 0; pintarCorrelacion(); },
            lugar: b => { presionar(b); pintarLugar(b.dataset.v); visitar('lugares', b.dataset.v, 3, b); },
            lista: b => { presionar(b); pintarLista(b.dataset.v); },
            serie: b => { presionar(b); pintarSerie(b.dataset.v); },
            trampa: b => { presionar(b); pintarTrampa(b.dataset.v); visitar('trampa', b.dataset.v, 3, b); },
            receta: b => { presionar(b); pintarReceta(b.dataset.v); visitar('receta', b.dataset.v, 4, b); },
            'organigrama-otra': () => { ciclo = 0; pintarOrganigrama(); }
        },
        alClic,
        alIniciar: () => {
            pintarDentro('1'); pintarCorrelacion(); pintarLugar('WHERE'); pintarTrampa('notin'); pintarReceta('rusa'); pintarOrganigrama(); pintarLista('ALL'); pintarSerie('base');
            ['dentro', 'lugar', 'trampa', 'receta', 'lista', 'serie'].forEach(a => $(`[data-accion="${a}"]`).setAttribute('aria-pressed', 'true'));
        },
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Excelente! Ya sabes partir una pregunta difícil en pasos fáciles.' } }
    });
})();
