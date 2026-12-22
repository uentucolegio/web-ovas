/* =========================================================
   OVA Vistas, índices y planes de ejecución
   Bases de Datos II · Unidad 1 · Familia Laboratorio de código
   El motor común (comun/motor.js) se encarga de la navegación, el
   progreso, las insignias y la evaluación. Aquí va lo propio del tema.
   Los resultados salen de recursos/bd_distribuidora_sinu.sql.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-bd2-vistas-indices-y-planes-de-ejecucion-v1',
        xpMax: 190,
        descubrimientos: ['vista', 'foto', 'portero', 'arbol', 'prefijo', 'plan', 'medir'],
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
        vista: ['Un compañero dice: «con la vista, la consulta será más rápida». ¿Qué le respondes?', ['No: el motor hace los mismos JOIN', 'Sí: la vista ya tiene los datos guardados', 'Sí: la vista crea un índice'], 0, 'la vista ordena tu código. La velocidad la dan los índices.', '¿qué guarda una vista: datos o una consulta?'],
        portero: ['Desde esta vista insertas una tienda nueva de Montería. ¿Qué pasa?', ['Se rechaza: la vista es de solo lectura', 'Entra solo en la vista, no en la tabla', 'Entra en la tabla clientes'], 2, 'cumple la condición de la vista, y la fila queda guardada en la tabla real.', 'la vista no guarda datos y el portero solo revisa la ciudad.'],
        prefijo: ['Tienes un índice (ciudad, nombre). ¿Qué búsqueda aprovecha mejor su orden?', ['WHERE nombre = \'Tienda Doña Ana\'', 'WHERE ciudad = \'Lorica\'', 'Las dos por igual'], 1, 'el índice está ordenado primero por ciudad. Sin la ciudad, los nombres quedan regados.', '¿cuál es la primera columna del índice?'],
        medir: ['¿Por qué la tercera medición leyó apenas 4 páginas?', ['Porque la tabla era más pequeña', 'Porque devolvió más filas', 'Porque todo lo que pide está en el índice'], 2, 'pidió solo id_cliente y fecha. Con el índice bastó y no tuvo que ir a la tabla.', 'compara las columnas del SELECT con las del índice.']
    };
    const MISIONES = {
        m1: { fin: '¡Capa de vistas lista! Cada área ve lo que necesita, y solo eso.' },
        m2: { partes: 2, fin: '¡Laboratorio superado! Primero la igualdad, después el rango. Ahora compruébalo midiendo en tu computador.' },
        m3: { fin: '¡Consultas curadas! La regla: deja la columna sola a un lado de la comparación.' }
    };
    const pre = sql => `<pre class="codigo chico"><code>${pintar(sql)}</code></pre>`;
    const datos = pares => pares.map(([t, n]) => `<div class="traza-dato"><span>${t}</span><b>${n}</b></div>`).join('');

    /* ---------- Vista: crear, usar y medir ---------- */
    const VISTA = {
        crear: ["CREATE VIEW v_ventas_detalle AS\nSELECT p.id_pedido, p.fecha, p.estado,\n       c.nombre AS cliente, e.nombre AS vendedor,\n       pr.nombre AS producto, ca.nombre AS categoria,\n       d.cantidad * d.precio_unitario AS subtotal\nFROM pedidos p\nJOIN clientes c ON c.id_cliente = p.id_cliente\nJOIN empleados e ON e.id_empleado = p.id_empleado\nJOIN detalle_pedido d ON d.id_pedido = p.id_pedido\nJOIN productos pr ON pr.id_producto = d.id_producto\nLEFT JOIN categorias ca ON ca.id_categoria = pr.id_categoria;",
            'Escribes los cinco JOIN <b>una sola vez</b>. La vista no guarda datos: guarda la consulta.', () => ''],
        usar: ["SELECT vendedor, SUM(subtotal) AS ventas\nFROM v_ventas_detalle\nWHERE estado = 'Entregado'\nGROUP BY vendedor\nORDER BY ventas DESC;",
            'Quien la usa ya no necesita saber de qué tablas sale cada dato. Si cambia una regla, la corriges en un solo lugar.',
            () => tabla(['vendedor', 'ventas'], [ ['Jorge Lara', 863100], ['Sofía Mendoza', 842400], ['Camila Ríos', 669200]], { extra: 'grande' })],
        rapida: ["-- Tú escribes:\nSELECT * FROM v_ventas_detalle\nWHERE id_pedido = 104;\n\n-- El motor ejecuta:\n--   los cinco JOIN de la definición\n--   más tu filtro id_pedido = 104",
            '<b>No.</b> Cuesta lo mismo que escribir los JOIN a mano. La vista ordena tu código; la velocidad la dan los índices.', () => '']
    };
    function pintarVista(v) {
        const [sql, texto, t] = VISTA[v];
        mostrar('#vis-codigo', pre(sql)); mostrar('#vis-texto', texto); mostrar('#vis-tabla', t());
    }

    /* ---------- Vista normal y materializada ---------- */
    let ventasNuevas = 0, foto = 0;
    function pintarFoto(texto) {
        const t = (n, alerta) => tabla(['mes', 'ventas', 'pedidos'], [ ['Febrero', 1567100, 4], ['Marzo', 807600 + n * 50000, 3 + n]], { clase: f => f[0] === 'Marzo' && alerta ? 'ojo' : '' });
        const vieja = foto !== ventasNuevas;
        $('#fot-base').innerHTML = t(ventasNuevas, ventasNuevas > 0);
        $('#fot-vista').innerHTML = t(ventasNuevas, ventasNuevas > 0);
        $('#fot-mat').innerHTML = t(foto, false);
        mostrar('#fot-texto', texto).classList.toggle('alerta', vieja);
    }

    /* ---------- WITH CHECK OPTION ---------- */
    const ERROR = fila => `<span class="error">ERROR:  new row violates check option for view "v_clientes_monteria"</span>\nDETAIL:  Failing row contains (${fila}).`;
    const PORTERO = {
        correo: ["UPDATE v_clientes_monteria\nSET email = 'porvenir@correo.co'\nWHERE id_cliente = 7;", 'UPDATE 1', '<b>Pasa.</b> El cliente sigue siendo de Montería. El cambio llega a la tabla <code>clientes</code>.'],
        lorica: ["INSERT INTO v_clientes_monteria\nVALUES (8, 'Tienda Nueva', 'Lorica', 'nueva@correo.co');", ERROR('8, Tienda Nueva, Lorica, nueva@correo.co'), '<b>Rechazado.</b> La fila nueva no se podría ver desde esta vista. Sin el portero habría entrado sin avisar.'],
        mudar: ["UPDATE v_clientes_monteria\nSET ciudad = 'Cereté'\nWHERE id_cliente = 2;", ERROR('2, Minimercado El Sinú, Cereté, …'), '<b>Rechazado.</b> Después del cambio, el cliente desaparecería de la vista.'],
        ajeno: ["UPDATE v_clientes_monteria\nSET email = 'otro@correo.co'\nWHERE id_cliente = 3;", 'UPDATE 0', '<b>No hay error, pero tampoco cambio.</b> Para esta vista, el cliente de Cereté no existe.']
    };
    function pintarPortero(v) {
        const [sql, salida, texto] = PORTERO[v];
        mostrar('#por-codigo', pre(sql)); mostrar('#por-consola', salida);
        mostrar('#por-texto', texto).classList.toggle('alerta', salida.includes('ERROR'));
    }

    /* ---------- Árbol B ---------- */
    const ARBOL = [
        ['La tabla tiene 1.000.000 de filas. Sin índice habría que leerlas todas para encontrar las del cliente 2026.', '1.000.000'],
        ['<b>Raíz.</b> ¿2026 es menor que 1667? No. ¿Menor que 3334? Sí. Vas por el camino del centro y olvidas dos tercios de los datos.', '333.000 aprox.'],
        ['<b>Nodo del centro.</b> 2026 está entre 1667 y 2222. De nuevo descartas dos caminos.', '111.000 aprox.'],
        ['<b>Hoja.</b> Encontraste el 2026 con la dirección de sus 185 ventas. Vas a la tabla solo por ellas. Todas las hojas están a la misma profundidad.', '185']
    ];
    let nivel = 0;
    function pintarArbol() {
        const c = (n, meta = false) => nivel >= n ? (meta ? 'meta' : 'camino') : '', no = n => nivel >= n ? 'no' : '';
        $('#arb').innerHTML = `<div class="nivel raiz"><div class="nodo ${c(1)}">1667 | 3334<small>raíz</small></div></div>
            <div class="nivel"><div class="nodo ${no(1)}">1 … 1666</div><div class="nodo ${c(2) || (nivel === 1 ? 'camino' : '')}">2222 | 2778<small>1667 … 3333</small></div><div class="nodo ${no(1)}">3334 … 5000</div></div>
            <div class="nivel"><div class="nodo ${c(3, true) || (nivel === 2 ? 'camino' : '')}">… 2025 · <b>2026</b> · 2027 …<small>1667 … 2221</small></div><div class="nodo ${no(2)}">2222 … 2777</div><div class="nodo ${no(2)}">2778 … 3333</div></div>`;
        $('#arb-cuentas').innerHTML = datos([ ['Nodos leídos', nivel], ['Filas por revisar', ARBOL[nivel][1]]]);
        $('#arb-texto').innerHTML = ARBOL[nivel][0];
        $('[data-accion="arbol"]').disabled = nivel === 3;
    }
    function arbol(b) {
        if (nivel < 3) nivel++;
        pintarArbol();
        if (nivel === 3) descubrir('arbol', b);
    }

    /* ---------- Prefijo izquierdo ---------- */
    const INDICE = [ ['2025', '2025-03-11'], ['2025', '2025-06-01'], ['2026', '2023-08-20'], ['2026', '2024-11-05'], ['2026', '2025-02-14'], ['2026', '2025-06-01'], ['2027', '2022-05-30'], ['2027', '2025-06-01'], ['2028', '2024-01-09'], ['2028', '2025-06-01']];
    const PREFIJO = {
        cliente: [f => f[0] === '2026', '<b>Sirve.</b> Las filas del cliente están juntas: el motor salta al primero y lee hasta que cambie.'],
        ambos: [f => f[0] === '2026' && f[1] >= '2025', '<b>Sirve aún mejor.</b> Dentro del cliente, las fechas ya están ordenadas. Primero la igualdad, después el rango.'],
        fecha: [f => f[1] === '2025-06-01', '<b>No ayuda.</b> La fecha buscada está regada entre todos los clientes, como buscar a cada «Carlos» en el directorio sin saber el apellido. Con 5.000 clientes, el motor prefirió leer la tabla completa.']
    };
    function pintarPrefijo(v) {
        $('#pre-tabla').innerHTML = tabla(['id_cliente', 'fecha'], INDICE, { clase: f => PREFIJO[v][0](f) ? 'ojo' : '', extra: 'grande' });
        mostrar('#pre-texto', PREFIJO[v][1]).classList.toggle('alerta', v === 'fecha');
    }

    /* ---------- Lectura de un plan ---------- */
    const PLAN = [
        ['Seq Scan · detalle_pedido', [6], 22, 'Lee completa la tabla del detalle: 22 líneas. Está entre los nodos más metidos, así que empezamos a leer por aquí. Al ejecutar, el motor arma antes la tabla hash de pedidos.'],
        ['Seq Scan · pedidos', [7, 8], 10, 'Lee los 10 pedidos y los deja en una tabla <b>hash</b>, lista para buscar por código.'],
        ['Hash Join', [4, 5], 22, 'Junta cada línea con su pedido. Ningún dato se pierde: siguen siendo 22 filas.'],
        ['Seq Scan · clientes', [9, 10], 7, 'Lee los 7 clientes y arma otra tabla hash.'],
        ['Hash Join', [2, 3], 22, 'A cada línea le pega su cliente.'],
        ['HashAggregate', [0, 1], 5, 'Llegaste arriba: agrupa por cliente y entrega 5 filas. Es el GROUP BY de tu consulta.']
    ];
    let nodo = 0;
    function pintarPlan() {
        const [n, ls, filas, texto] = PLAN[nodo];
        $$('#pla-codigo .linea').forEach(l => l.classList.toggle('activa', ls.includes(+l.dataset.l)));
        $('#pla-cuentas').innerHTML = datos([ ['Nodo', `${nodo + 1} de 6`], ['Filas que entrega', filas]]);
        mostrar('#pla-texto', `<b>${n}.</b> ${texto}`);
        $('[data-accion="plan"]').disabled = nodo === PLAN.length - 1;
    }
    function plan(b) {
        if (nodo < PLAN.length - 1) nodo++;
        pintarPlan();
        if (nodo === PLAN.length - 1) descubrir('plan', b);
    }

    /* ---------- Mediciones del laboratorio ---------- */
    const MEDIDAS = [
        ['Sin índice', 54.047, '54,0 ms', 'Parallel Seq Scan', '7.360', 'SELECT * FROM ventas_historico\nWHERE id_cliente = 2026;', 'Leyó el millón de filas entre tres procesos para devolver 185.'],
        ['Índice en id_cliente', .977, '0,98 ms', 'Bitmap Heap Scan', '189', 'SELECT * FROM ventas_historico\nWHERE id_cliente = 2026;', 'La misma consulta, unas 55 veces más rápida: el índice marcó dónde estaban las 185 filas.'],
        ['Índice (id_cliente, fecha)', .282, '0,28 ms', 'Index Only Scan', '4', "SELECT id_cliente, fecha\nFROM ventas_historico\nWHERE id_cliente = 2026\n  AND fecha >= DATE '2025-01-01';", '<b>Ojo: es otra consulta.</b> Pide solo dos columnas que ya están en el índice, así que ni siquiera tocó la tabla.']
    ];
    function pintarMedida(i) {
        const [, , t, op, pag, sql, texto] = MEDIDAS[i];
        $$('.tiempo').forEach((x, k) => x.setAttribute('aria-pressed', String(k === i)));
        mostrar('#med-codigo', pre(sql)); mostrar('#med-texto', `<b>${t} · ${op}.</b> ${texto}`);
        $('#med-cuentas').innerHTML = datos([ ['Páginas leídas', pag], ['Filas devueltas', i === 2 ? 41 : 185]]);
    }

    /* =====================================================
       EVALUACIÓN
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Qué guarda una vista normal?', opciones: ['Una copia de los datos', 'La consulta que la define', 'Un índice de cada tabla', 'El plan de ejecución'], correcta: 1, bien: 'Por eso siempre muestra datos actualizados y no ocupa espacio con filas.', mal: 'Recuerda qué pasó con la vista normal al registrar una venta.', objetivo: 'o1' },
        { pregunta: 'Registraste ventas hoy y la vista materializada no las muestra. ¿Qué falta?', opciones: ['Ejecutar REFRESH MATERIALIZED VIEW', 'Crear un índice único', 'Borrar la caché del navegador', 'Agregar WITH CHECK OPTION'], correcta: 0, bien: 'Es una foto: solo cambia cuando la vuelves a tomar.', mal: 'La vista materializada no se actualiza sola. ¿Qué botón usaste?', objetivo: 'o1' },
        { pregunta: '¿Cuál de estas vistas es actualizable directamente?', opciones: ['La que suma ventas por mes con GROUP BY', 'La que une cinco tablas con JOIN', 'La que filtra los clientes de Montería en una sola tabla', 'La que usa DISTINCT sobre ciudades'], correcta: 2, bien: 'Una sola tabla y sin resumir: cada fila de la vista es una fila real.', mal: 'Piensa en cuál puedes saber con exactitud qué fila de qué tabla cambiar.', objetivo: 'o1' },
        { pregunta: 'Tu consulta usa WHERE id_producto = 8 AND fecha >= \'2025-06-01\'. ¿Qué índice le conviene?', opciones: ['(fecha)', '(fecha, id_producto)', '(cantidad, id_producto)', '(id_producto, fecha)'], correcta: 3, bien: 'Primero la igualdad y después el rango.', mal: 'Busca el que empieza por la columna que se compara con =.', objetivo: 'o2' },
        { pregunta: 'Un compañero propone crear un índice en cada columna «por si acaso». ¿Cuál es el principal problema?', opciones: ['PostgreSQL solo permite un índice por tabla', 'Cada INSERT, UPDATE y DELETE se vuelve más lento', 'Las consultas dejarían de funcionar', 'Los índices borran los NULL'], correcta: 1, bien: 'Además ocupan disco. Crea índices para consultas frecuentes.', mal: 'Piensa qué debe actualizarse cada vez que entra una fila nueva.', objetivo: 'o2' },
        { pregunta: 'Para impedir dos clientes con el mismo correo: CREATE ___ INDEX ux_email ON clientes (email)', respuesta: ['UNIQUE'], bien: 'Un índice único acelera la búsqueda y además impide duplicados.', mal: 'Es la palabra inglesa para «único».', objetivo: 'o2' },
        { pregunta: 'En un plan, ¿por dónde empiezas a leer?', opciones: ['Por los nodos más metidos, subiendo hacia el primero', 'Por la primera línea, bajando', 'Por el nodo de mayor costo', 'Da igual, se ejecutan todos a la vez'], correcta: 0, bien: 'Las hojas leen las tablas y entregan filas a los de arriba.', mal: '¿Qué nodo puede trabajar sin esperar filas de otro?', objetivo: 'o3' },
        { pregunta: 'En una tabla de un millón de filas ves Seq Scan con 999.815 filas descartadas para devolver 185. ¿Qué sospechas?', opciones: ['Que la consulta está perfecta', 'Que la tabla está vacía', 'Que falta un índice útil o la condición impide usarlo', 'Que sobra la clave primaria'], correcta: 2, bien: 'Leer casi todo para devolver casi nada es la señal clásica.', mal: 'Compara lo que leyó con lo que devolvió.', objetivo: 'o3' }
    ];

    ova.arrancar({
        animaciones: { portada },
        acciones: {
            comprobar, responder, arbol, plan,
            vista: b => { presionar(b); pintarVista(b.dataset.v); visitar('vista', b.dataset.v, 3, b); },
            vender: b => {
                if (ventasNuevas >= 5) return pintarFoto('Con cinco ventas basta para ver la diferencia. Pulsa <b>REFRESH</b>.');
                ventasNuevas++;
                pintarFoto('La vista normal ya muestra la venta nueva. La materializada sigue con la foto vieja. Pulsa <b>REFRESH</b>.');
            },
            refrescar: b => {
                if (foto === ventasNuevas) return pintarFoto('No hay nada nuevo que actualizar. Primero registra una venta.');
                foto = ventasNuevas;
                pintarFoto('<b>Foto nueva.</b> Es la mejor opción para tableros pesados que aceptan datos de hace un rato. MySQL no la trae: se imita con una tabla de resumen.');
                descubrir('foto', b);
            },
            portero: b => { presionar(b); pintarPortero(b.dataset.v); visitar('portero', b.dataset.v, 4, b); },
            'arbol-otra': () => { nivel = 0; pintarArbol(); },
            prefijo: b => { presionar(b); pintarPrefijo(b.dataset.v); visitar('prefijo', b.dataset.v, 3, b); },
            'plan-otra': () => { nodo = 0; pintarPlan(); },
            medida: b => { pintarMedida(+b.dataset.v); visitar('medir', b.dataset.v, 3, b); }
        },
        alClic,
        alIniciar: () => {
            $('#med-barras').innerHTML = `<h3>Tiempo de ejecución (menos es mejor)</h3><div class="tiempos">${MEDIDAS.map(([n, ms, t], i) => `<button type="button" class="tiempo" data-accion="medida" data-v="${i}" aria-pressed="false"><span><b>${n}</b><b>${t}</b></span><i style="width:${ms / 54.047 * 100}%"></i></button>`).join('')}</div>`;
            pintarVista('crear'); pintarFoto('Las tres muestran lo mismo. Pulsa <b>Registrar venta de marzo</b> y mira cuál se queda atrás.'); pintarPortero('correo'); pintarArbol(); pintarPrefijo('cliente'); pintarPlan(); pintarMedida(0);
            ['vista', 'portero', 'prefijo'].forEach(a => $(`[data-accion="${a}"]`).setAttribute('aria-pressed', 'true'));
        },
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Excelente! Ya no adivinas por qué una consulta es lenta: lo mides.' } }
    });
})();
