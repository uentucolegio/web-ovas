/* =========================================================
   OVA Agregación, GROUP BY y HAVING
   Bases de Datos II · Unidad 1 · Familia Laboratorio de código
   El motor común (comun/motor.js) se encarga de la navegación, el
   progreso, las insignias y la evaluación. Aquí va lo propio del tema.
   Los resultados salen de recursos/bd_distribuidora_sinu.sql.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-bd2-agregacion-group-by-having-v1',
        xpMax: 190,
        descubrimientos: ['agregados', 'nulos', 'grupos', 'motor', 'having', 'inflados', 'reportes'],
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
        agregados: ['La Vela aromática sube de $6.500 a $7.500. ¿Qué resultados cambian?', ['MIN y MAX', 'SUM y AVG', 'COUNT(*)'], 1, 'la suma sube $1.000 y el promedio $100. La Vela no es la más barata ni la más cara, y siguen siendo 10 filas.', '¿la Vela es el producto más barato o el más caro? ¿Hay más filas que antes?'],
        nulos: ['Llega otra vendedora y su comisión está sin registrar (NULL). ¿Qué pasa con AVG(comision)?', ['Baja: se divide entre una más', 'Queda en NULL', 'No cambia'], 2, 'AVG deja por fuera los NULL: ni suman ni dividen. COUNT(*) sí aumentaría.', 'mira qué hizo AVG cuando Sofía estaba sin dato.'],
        grupos: ['Camila, Jorge y Sofía atendieron los 10 pedidos. ¿Cuántas filas salen al agrupar pedidos por id_empleado?', ['3', '6', '10'], 0, 'sale una fila por cada vendedor que aparece en pedidos.', 'cada valor distinto de id_empleado es una caja.'],
        inflados: ['Unes pedidos con su detalle y quieres saber cuántos pedidos hay. ¿Qué escribes?', ['COUNT(p.id_pedido)', 'COUNT(DISTINCT p.id_pedido)', 'COUNT(*)'], 1, 'DISTINCT cuenta cada número de pedido una sola vez, aunque se repita en varias líneas.', 'el número del pedido se repite en cada línea y nunca es NULL.'],
        reportes: ['En el resultado de ROLLUP hay una fila con Montería, NULL y 1.684.700. ¿Qué es?', ['Un cliente sin nombre', 'El total de todas las ciudades', 'El subtotal de Montería'], 2, 'el NULL en cliente quiere decir «todos los clientes» de esa ciudad.', 'la ciudad sí tiene nombre. ¿Qué columna está resumida?']
    };
    const MISIONES = {
        m1: { fin: '¡Indicadores listos! Ticket promedio: $339.243. La Gaseosa gana en unidades y el Arroz en dinero. El único cargo repetido es Vendedora, con promedio de $2.550.000.' },
        m2: { fin: '¡Cuatro de cuatro! Antes de agrupar, di en voz alta qué representa cada fila.' },
        m3: { fin: '¡Tablero interpretado! Un gráfico sirve cuando la conclusión se puede defender con sus números.' }
    };
    const pre = sql => `<pre class="codigo chico"><code>${pintar(sql)}</code></pre>`;
    const dinero = n => '$' + numero(n);

    /* ---------- Funciones de agregación ---------- */
    const PRODUCTOS = [ ['Queso costeño 1 kg', 22000], ['Suero atollabuey 500 g', 9500], ['Arroz 5 kg', 24500], ['Fríjol cargamanto 1 kg', 12800], ['Café molido 500 g', 18900],
        ['Gaseosa 1.5 L', 5200], ['Jabón en barra x3', 7600], ['Detergente 2 kg', 21000], ['Panela x4', 8400], ['Vela aromática', 6500]];
    const AGREGADOS = {
        COUNT: ['COUNT(*)', '10', 'productos en el catálogo', 'Cuenta filas. No mira qué hay dentro de ellas.', () => true],
        SUM: ['SUM(precio)', '136.400', 'pesos, uno de cada producto', 'Suma toda la columna. ¿Tiene sentido sumar precios? El motor no te lo va a preguntar: esa decisión es tuya.', () => true],
        AVG: ['AVG(precio)', '13.640', 'pesos en promedio', 'Es la suma dividida entre 10. Ningún producto cuesta exactamente eso.', () => true],
        MIN: ['MIN(precio)', '5.200', 'pesos, el más barato', 'También funciona con fechas (la primera) y con textos (el primero en orden alfabético).', f => f[1] === 5200],
        MAX: ['MAX(precio)', '24.500', 'pesos, el más caro', 'Te da el precio, no el nombre del producto. Para saber cuál es, te servirá una subconsulta.', f => f[1] === 24500]
    };
    function pintarAgregado(v) {
        const [fx, valor, unidad, texto, usa] = AGREGADOS[v];
        $('#agr-tabla').innerHTML = tabla(['nombre', 'precio'], PRODUCTOS, { clase: f => usa(f) ? 'viva' : '' });
        mostrar('#agr-codigo', pre(`SELECT ${fx} FROM productos;`));
        mostrar('#agr-valor', `${valor}<small>${unidad}</small>`);
        mostrar('#agr-texto', texto);
    }

    /* ---------- NULL en los promedios ---------- */
    function pintarComision(v) {
        const sofia = v === 'nulo' ? null : +v, valores = [100000, 200000, sofia].filter(x => x !== null);
        const suma = valores.reduce((a, b) => a + b, 0);
        mostrar('#nul-tabla', tabla(['vendedor', 'comision'], [ ['Camila', 100000], ['Jorge', 200000], ['Sofía', sofia]], { clase: f => f[0] === 'Sofía' ? 'ojo' : '', extra: 'grande' }));
        mostrar('#nul-cuentas', [ ['COUNT(*)', 3], ['COUNT(comision)', valores.length], ['AVG(comision)', numero(suma / valores.length)]].map(([t, n]) => `<div class="traza-dato"><span>${t}</span><b>${n}</b></div>`).join(''));
        mostrar('#nul-texto', {
            nulo: '<b>300.000 ÷ 2.</b> NULL significa «no se sabe»: AVG saca a Sofía de la cuenta y el promedio sube.',
            0: '<b>300.000 ÷ 3.</b> Cero sí es un dato: Sofía no ganó comisión y el promedio baja.',
            300000: '<b>600.000 ÷ 3.</b> Con los tres datos completos no hay sorpresas.'
        }[v]);
    }

    /* ---------- La fábrica de grupos ---------- */
    const FABRICA = {
        productos: ['id_categoria', 'productos', [ ['1 · Lácteos', ['Queso', 'Suero']], ['2 · Granos', ['Arroz', 'Fríjol', 'Panela']], ['3 · Bebidas', ['Café', 'Gaseosa']], ['4 · Aseo', ['Jabón', 'Detergente']], [null, ['Vela']]],
            'La Vela no tiene categoría y aun así forma su propio grupo: todos los NULL van a la misma caja. Mascotas no aparece, porque aquí solo se miran productos.'],
        clientes: ['ciudad', 'clientes', [ ['Montería', ['La Esquina', 'El Sinú', 'El Porvenir']], ['Cereté', ['Autoservicio']], ['San Pelayo', ['Granero']], ['Lorica', ['Doña Ana']], ['Sahagún', ['Supermercado']]],
            'Siete filas se vuelven cinco. ¿Podrías pedir también el nombre? No: en la caja de Montería hay tres.'],
        pedidos: ['estado', 'pedidos', [ ['Entregado', [101, 102, 103, 104, 105, 106, 109]], ['Pendiente', [108, 110]], ['Cancelado', [107]]],
            'Diez pedidos, tres cajas. Toda columna del SELECT va en el GROUP BY o dentro de una función.']
    };
    function pintarFabrica(v) {
        const [col, tab, grupos, texto] = FABRICA[v];
        $('#fab-cajas').innerHTML = grupos.map(([n, xs]) => `<div class="caja-grupo"><b>${celda(n)}</b>${xs.map(x => `<span>${x}</span>`).join('')}</div>`).join('');
        gsap.fromTo('#fab-cajas span', { y: -40, opacity: 0 }, { y: 0, opacity: 1, duration: .4, stagger: .05, ease: 'back.out(1.5)' });
        mostrar('#fab-codigo', pre(`SELECT ${col}, COUNT(*)\nFROM ${tab}\nGROUP BY ${col};`));
        mostrar('#fab-tabla', tabla([col, 'count'], grupos.map(([n, xs]) => [n && n.split(' · ')[0], xs.length])));
        mostrar('#fab-texto', texto);
    }

    /* ---------- El orden en que se evalúa ---------- */
    const MOTOR = [
        ['FROM', [2, 3, 4], 22, 'filas', 'Primero reúne las tablas: 22 líneas de pedido, cada una con su cliente.'],
        ['WHERE', [5], 21, 'filas', 'Quita la línea del pedido cancelado. Aún no hay totales: por eso aquí no puedes usar SUM.'],
        ['GROUP BY', [6], 5, 'grupos', 'Junta las filas por cliente. Los dos que nunca compraron no llegaron hasta aquí.'],
        ['HAVING', [7], 2, 'grupos', 'Ahora sí existen los totales. Quedan La Esquina y El Sinú.'],
        ['SELECT', [0, 1], 2, 'filas', 'Calcula las columnas y bautiza el total. El alias nace en este paso, no antes.'],
        ['ORDER BY', [8], 2, 'filas', 'Al final ordena. Como va después de SELECT, sí puede usar el alias total.']
    ];
    let mot = 0;
    function pintarMotor() {
        const [c, ls, n, u, t] = MOTOR[mot];
        $$('#mot-codigo .linea').forEach(l => l.classList.toggle('activa', ls.includes(+l.dataset.l)));
        mostrar('#mot-cuentas', [ ['Paso', `${mot + 1} de 6`], ['Cláusula', c], [u === 'filas' ? 'Filas' : 'Grupos', n]].map(([a, b]) => `<div class="traza-dato"><span>${a}</span><b>${b}</b></div>`).join(''));
        mostrar('#mot-texto', `<b>${c}.</b> ${t}`);
        $('#mot-embudo').innerHTML = MOTOR.map((m, i) => `<div class="${i <= mot ? 'hecho' : ''}">${m[0]}<small>${i <= mot ? `${m[2]} ${m[3]}` : '·'}</small></div>`).join('');
        $('[data-accion="motor"]').disabled = mot === MOTOR.length - 1;
    }
    function motor(b) {
        if (mot < MOTOR.length - 1) mot++;
        pintarMotor();
        if (mot === MOTOR.length - 1) descubrir('motor', b);
    }

    /* ---------- WHERE y HAVING con controles ---------- */
    const COMPRAS = [ ['Tienda La Esquina', 1348900, 0], ['Minimercado El Sinú', 880400, 0], ['Autoservicio Cereté', 362400, 126000], ['Granero San Pelayo', 194000, 0], ['Tienda Doña Ana', 133600, 0]];
    let conCancelados = true;
    function pintarHaving() {
        const lim = +$('#limite').value, filas = COMPRAS.map(([n, t, x]) => [n, t + (conCancelados ? x : 0)]);
        const quedan = filas.filter(f => f[1] > lim).length;
        $('#lim-valor').textContent = dinero(lim);
        $('#hav-codigo').innerHTML = pre(`SELECT c.nombre, SUM(d.cantidad * d.precio_unitario)\nFROM clientes c JOIN pedidos p … JOIN detalle_pedido d …\n${conCancelados ? '-- sin WHERE: cuentan todos los pedidos' : "WHERE p.estado <> 'Cancelado'"}\nGROUP BY c.id_cliente, c.nombre\nHAVING SUM(d.cantidad * d.precio_unitario) > ${lim};`);
        $('#hav-tabla').innerHTML = tabla(['cliente', 'total'], filas, { clase: f => f[1] > lim ? (f[0] === 'Autoservicio Cereté' ? 'ojo' : '') : 'fuera', extra: 'grande' });
        $('#hav-texto').innerHTML = lim >= 400000 && lim < 488400
            ? `<b>Mira a Cereté.</b> ${conCancelados ? 'Pasa el límite solo porque le sumaste un pedido cancelado.' : 'Sin el pedido cancelado ya no alcanza. El WHERE cambió a quién deja pasar el HAVING.'}`
            : `<b>${quedan} de 5 clientes</b> pasan el límite. ${conCancelados ? 'Cereté incluye un pedido cancelado de $126.000.' : 'Cereté bajó de $488.400 a $362.400.'}`;
    }

    /* ---------- Conteos inflados ---------- */
    const LINEAS_ESQUINA = [ ['101', 'Arroz 5 kg'], ['101', 'Gaseosa 1.5 L'], ['101', 'Queso costeño 1 kg'], ['103', 'Arroz 5 kg'], ['103', 'Panela x4'], ['108', 'Gaseosa 1.5 L'], ['108', 'Panela x4']];
    function pintarInflado(v) {
        const unicos = v === 'unicos', primera = i => !i || LINEAS_ESQUINA[i - 1][0] !== LINEAS_ESQUINA[i][0];
        mostrar('#inf-tabla', tabla(['id_pedido', 'producto'], LINEAS_ESQUINA, { clase: (_, i) => !unicos || primera(i) ? 'ojo' : '', extra: 'grande' }));
        mostrar('#inf-valor', unicos ? '3<small>pedidos distintos: correcto</small>' : '7<small>líneas, no pedidos: inflado</small>');
        mostrar('#inf-texto', unicos ? 'DISTINCT cuenta cada pedido una sola vez. Con sumas no sirve: borraría valores repetidos que sí son legítimos. Ahí conviene agregar primero y combinar después.'
            : 'COUNT(*) cuenta todas las filas resaltadas. Si lo reportas como «pedidos», dirías más del doble de los que hubo.');
        $('#inf-texto').classList.toggle('alerta', !unicos);
        $('#inf-resumen').innerHTML = tabla(['cliente (sin cancelados)', 'líneas', 'pedidos'], [ ['Tienda La Esquina', 7, 3], ['Minimercado El Sinú', 7, 3], ['Autoservicio Cereté', 3, 1], ['Granero San Pelayo', 2, 1], ['Tienda Doña Ana', 2, 1]], { vivas: [unicos ? 2 : 1] });
    }

    /* ---------- Reportes ---------- */
    const REPORTES = {
        filter: ["SELECT e.nombre,\n  COUNT(*) AS pedidos,\n  COUNT(*) FILTER (WHERE estado = 'Entregado') AS ent,\n  COUNT(*) FILTER (WHERE estado = 'Pendiente') AS pend,\n  SUM(CASE WHEN estado = 'Cancelado'\n           THEN 1 ELSE 0 END) AS canc\nFROM pedidos p JOIN empleados e\n  ON e.id_empleado = p.id_empleado\nGROUP BY e.nombre;",
            'Los estados pasan de filas a columnas. <b>FILTER</b> es de PostgreSQL; <b>CASE</b> funciona en cualquier motor.',
            () => tabla(['vendedor', 'pedidos', 'ent', 'pend', 'canc'], [ ['Camila Ríos', 4, 2, 1, 1], ['Jorge Lara', 3, 3, 0, 0], ['Sofía Mendoza', 3, 2, 1, 0]], { extra: 'grande' })],
        string: ["SELECT ca.nombre AS categoria,\n  STRING_AGG(pr.nombre, ', '\n             ORDER BY pr.nombre) AS productos\nFROM categorias ca\nJOIN productos pr\n  ON pr.id_categoria = ca.id_categoria\nGROUP BY ca.nombre;\n-- En MySQL: GROUP_CONCAT",
            'También se resumen textos: une los nombres de cada grupo en una celda, en el orden que pidas.',
            () => tabla(['categoria', 'productos'], [ ['Aseo', 'Detergente 2 kg, Jabón en barra x3'], ['Bebidas', 'Café molido 500 g, Gaseosa 1.5 L'], ['Granos', 'Arroz 5 kg, Fríjol cargamanto 1 kg, Panela x4'], ['Lácteos', 'Queso costeño 1 kg, Suero atollabuey 500 g']])],
        rollup: ["SELECT c.ciudad, c.nombre,\n  SUM(d.cantidad * d.precio_unitario) AS ventas\nFROM clientes c JOIN pedidos p …\nWHERE p.estado = 'Entregado'\nGROUP BY ROLLUP (c.ciudad, c.nombre);\n-- En MySQL: GROUP BY … WITH ROLLUP",
            'Una sola consulta trae detalle, subtotales y total. Los NULL resaltados no son datos perdidos: dicen «todos».',
            () => tabla(['ciudad', 'cliente', 'ventas'], [ ['Cereté', 'Autoservicio Cereté', 362400], ['Cereté', null, 362400], ['Lorica', 'Tienda Doña Ana', 133600], ['Lorica', null, 133600], ['Montería', 'Minimercado El Sinú', 669400], ['Montería', 'Tienda La Esquina', 1015300], ['Montería', null, 1684700], ['San Pelayo', 'Granero San Pelayo', 194000], ['San Pelayo', null, 194000], [null, null, 2374700]], { clase: f => f[1] === null ? 'ojo' : '' })]
    };
    function pintarReporte(v) {
        const [sql, texto, t] = REPORTES[v];
        mostrar('#rep-codigo', pre(sql)); mostrar('#rep-texto', texto); mostrar('#rep-tabla', t());
    }

    /* ---------- Tablero de la misión 3 ---------- */
    const COLORES = { Granos: '#15803d', Bebidas: '#f59e0b', 'Lácteos': '#2563eb', Aseo: '#db2777' };
    const VENTAS = [ ['Montería', 1684700, { Granos: 976500, Bebidas: 427200, 'Lácteos': 281000 }], ['Cereté', 362400, { Bebidas: 187200, Aseo: 175200 }],
        ['San Pelayo', 194000, { Granos: 128000, 'Lácteos': 66000 }], ['Lorica', 133600, { 'Lácteos': 88000, Aseo: 45600 }]];
    function pintarTablero() {
        $('#tablero').innerHTML = `<h3>Ventas entregadas por ciudad</h3><div class="leyenda">${Object.entries(COLORES).map(([n, c]) => `<span><i style="background:${c}"></i>${n}</span>`).join('')}</div>
            <div class="barras">${VENTAS.map(([ciudad, total, cats]) => `<div class="barra-fila"><b><span>${ciudad}</span><span>${dinero(total)}</span></b><div class="barra-pista">${Object.entries(cats).map(([n, x]) => {
                const t = `${ciudad} · ${n}: ${dinero(x)} (${Math.round(x / total * 100)} %)`;
                return `<button type="button" data-accion="dato" data-t="${t}" title="${t}" aria-label="${t}" style="width:${x / 16847}%;background:${COLORES[n]}"></button>`;
            }).join('')}</div></div>`).join('')}</div><p id="tab-dato" aria-live="polite">Toca un tramo de la barra para ver su valor. El total es ${dinero(2374700)}.</p>`;
    }

    /* =====================================================
       EVALUACIÓN
       ===================================================== */
    const QUIZ = [
        { pregunta: 'Siete clientes, uno sin correo registrado (NULL). ¿Qué devuelve COUNT(email)?', opciones: ['7', '1', '6', 'NULL'], correcta: 2, bien: 'COUNT(columna) ignora los NULL; COUNT(*) sí contaría los 7.', mal: 'Con el nombre de una columna, COUNT solo cuenta los valores que existen.', objetivo: 'o1' },
        { pregunta: 'Cuatro notas: 4, 5, 3 y NULL. ¿Cuánto da AVG(nota)?', opciones: ['4', '3', '0', 'Da error'], correcta: 0, bien: 'Promedia solo tres valores: 12 ÷ 3.', mal: 'El NULL no se cuenta como cero: ni suma ni divide.', objetivo: 'o1' },
        { pregunta: '¿Qué función te dice la fecha del último pedido?', opciones: ['COUNT(fecha)', 'SUM(fecha)', 'AVG(fecha)', 'MAX(fecha)'], correcta: 3, bien: 'MAX también funciona con fechas: la mayor es la más reciente.', mal: 'Piensa cuál es la fecha «más grande».', objetivo: 'o1' },
        { pregunta: 'Quieres las categorías cuyo precio promedio supera 15.000. ¿Dónde va la condición?', opciones: ['WHERE AVG(precio) > 15000', 'HAVING AVG(precio) > 15000', 'GROUP BY AVG(precio) > 15000', 'ORDER BY AVG(precio) > 15000'], correcta: 1, bien: 'El promedio existe solo después de agrupar, y HAVING filtra grupos.', mal: 'WHERE se evalúa antes de que existan los grupos.', objetivo: 'o2' },
        { pregunta: 'SELECT ciudad, COUNT(*) FROM clientes GROUP BY ___', respuesta: ['ciudad'], bien: 'Toda columna suelta del SELECT debe estar en el GROUP BY.', mal: 'Mira qué columna aparece en el SELECT sin función.', objetivo: 'o2' },
        { pregunta: 'Para un reporte solo de Montería, ¿por qué es mejor WHERE ciudad = \'Montería\' que ponerlo en HAVING?', opciones: ['Porque HAVING no acepta textos', 'Porque el resultado sería distinto', 'Porque descarta las filas antes de agrupar y trabaja menos', 'Porque HAVING solo funciona en MySQL'], correcta: 2, bien: 'Filtra lo antes posible: el resultado es igual, el esfuerzo no.', mal: 'Piensa cuántos grupos habría que armar para luego botarlos.', objetivo: 'o2' },
        { pregunta: 'En el resultado de GROUP BY ROLLUP (ciudad, cliente), ¿qué significa una fila con ciudad NULL y cliente NULL?', opciones: ['Un cliente sin ciudad', 'El total general', 'Un error en los datos', 'El subtotal de la última ciudad'], correcta: 1, bien: 'Las dos columnas están resumidas: es el total de todo.', mal: 'En ROLLUP, NULL quiere decir «todos». Aquí aparece en las dos columnas.', objetivo: 'o3' },
        { pregunta: 'Necesitas, en una fila por vendedor, una columna con entregados y otra con pendientes. ¿Qué funciona en cualquier motor?', opciones: ['SUM(CASE WHEN estado = \'Entregado\' THEN 1 ELSE 0 END)', 'COUNT(estado = \'Entregado\')', 'STRING_AGG(estado, \', \')', 'GROUP BY ROLLUP (estado)'], correcta: 0, bien: 'CASE suma 1 solo cuando se cumple. FILTER hace lo mismo en PostgreSQL.', mal: 'Busca la opción que vale 1 cuando se cumple la condición y 0 cuando no.', objetivo: 'o3' }
    ];

    let movioLimite = false, movioWhere = false;
    const revisarHaving = b => { if (movioLimite && movioWhere) descubrir('having', b); };
    ova.arrancar({
        animaciones: { portada },
        acciones: {
            comprobar, responder, motor,
            agregado: b => { presionar(b); pintarAgregado(b.dataset.v); visitar('agregados', b.dataset.v, 5, b); },
            comision: b => { presionar(b); pintarComision(b.dataset.v); visitar('nulos', b.dataset.v, 3, b); },
            fabrica: b => { presionar(b); pintarFabrica(b.dataset.v); visitar('grupos', b.dataset.v, 3, b); },
            'motor-otra': () => { mot = 0; pintarMotor(); },
            cancelados: b => { presionar(b); conCancelados = b.dataset.v === 'si'; pintarHaving(); if (!conCancelados) movioWhere = true; revisarHaving(b); },
            inflado: b => { presionar(b); pintarInflado(b.dataset.v); visitar('inflados', b.dataset.v, 2, b); },
            reporte: b => { presionar(b); pintarReporte(b.dataset.v); visitar('reportes', b.dataset.v, 3, b); },
            dato: b => { $('#tab-dato').textContent = b.dataset.t; }
        },
        alClic,
        alIniciar: () => {
            pintarAgregado('COUNT'); pintarComision('nulo'); pintarFabrica('productos'); pintarMotor(); pintarHaving(); pintarInflado('filas'); pintarReporte('filter'); pintarTablero();
            ['agregado', 'comision', 'fabrica', 'cancelados', 'inflado', 'reporte'].forEach(a => $(`[data-accion="${a}"]`).setAttribute('aria-pressed', 'true'));
            $('#limite').addEventListener('input', pintarHaving);
            $('#limite').addEventListener('change', e => { movioLimite = true; revisarHaving(e.target); });
        },
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Excelente! Ya conviertes filas sueltas en respuestas para decidir.' } }
    });
})();
