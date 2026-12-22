/* =========================================================
   OVA Combinaciones múltiples: INNER, LEFT, RIGHT y FULL JOIN
   Bases de Datos II · Unidad 1 · Familia Laboratorio de código
   El motor común (comun/motor.js) se encarga de la navegación, el
   progreso, las insignias y la evaluación. Aquí va lo propio del tema.
   Los resultados salen de recursos/bd_distribuidora_sinu.sql.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-bd2-combinaciones-multiples-join-v1',
        xpMax: 180,
        descubrimientos: ['mapa', 'tipos', 'empareja', 'filtro', 'cadena', 'jefes'],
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
        mapa: ['Quieres el nombre del empleado que atendió cada pedido (p es pedidos y e es empleados). ¿Qué va en el ON?', ['p.id_pedido = e.id_empleado', 'p.id_empleado = e.id_empleado', 'p.id_cliente = e.id_jefe'], 1, 'la columna id_empleado de pedidos apunta a la clave de empleados.', 'busca la columna de pedidos que guarda quién atendió.'],
        tipos: ['Partes de productos y quieres ver los 10, incluida la Vela, pero no a Mascotas. ¿Qué JOIN usas con categorias?', ['INNER JOIN', 'FULL JOIN', 'LEFT JOIN'], 2, 'LEFT conserva toda la tabla de la izquierda, que aquí es productos.', 'la tabla que no quieres perder está a la izquierda.'],
        filtro: ['Quieres todas las categorías y, al lado, solo sus productos de más de $20.000. ¿Dónde va la condición del precio?', ['En el ON del LEFT JOIN', 'En el WHERE', 'Da igual: el resultado no cambia'], 0, 'así decide con quién se empareja cada categoría, sin borrar las que quedan solas.', '¿qué le pasa a una categoría que queda con NULL si filtras después?'],
        jefes: ['Contratan a alguien que todavía no tiene jefe asignado. ¿Con cuál consulta aparece en el listado?', ['Con las dos', 'Solo con LEFT JOIN', 'Solo con INNER JOIN'], 1, 'sin jefe no encuentra pareja: INNER lo saca y LEFT lo conserva con jefe NULL.', 'le pasa lo mismo que a Laura.']
    };
    const MISIONES = {
        m1: { fin: 'Son 9, 10, 10 y 3 filas. La última deja a Laura, Andrés y Mario: ninguno atiende pedidos.' },
        m2: { partes: 2, fin: '¡Reporte listo! Devuelve 17 filas, una por cada línea de los pedidos entregados.' },
        m3: { fin: '¡Caso resuelto! (a) Vela aromática. (b) Jorge Lara. (c) Vela aromática no tiene categoría y Mascotas no tiene productos.' }
    };

    /* ---------- El mapa de tablas ---------- */
    const RELACIONES = [
        ['productos', 'id_categoria', 'categorias', 'id_categoria', 'Cada producto pertenece a una categoría, o a ninguna: esta columna admite NULL.'],
        ['detalle_pedido', 'id_producto', 'productos', 'id_producto', 'Cada línea del pedido dice qué producto se vendió.'],
        ['detalle_pedido', 'id_pedido', 'pedidos', 'id_pedido', 'Un pedido tiene varias líneas: una por producto.'],
        ['pedidos', 'id_cliente', 'clientes', 'id_cliente', 'Todo pedido es de un cliente, pero hay clientes sin pedidos.'],
        ['pedidos', 'id_empleado', 'empleados', 'id_empleado', 'Todo pedido lo atiende un empleado.'],
        ['empleados', 'id_jefe', 'empleados', 'id_empleado', 'La tabla se apunta a sí misma: el jefe también es un empleado.']
    ];
    function relacion(b) {
        presionar(b);
        const [hija, fk, padre, pk, texto] = RELACIONES[+b.dataset.v];
        $$('.tabla-mod').forEach(t => {
            const n = t.dataset.tabla;
            t.classList.toggle('on', n === hija || n === padre);
            $$('[data-col]', t).forEach(c => c.classList.toggle('on', (n === hija && c.dataset.col === fk) || (n === padre && c.dataset.col === pk)));
        });
        mostrar('#mapa-texto', `<code>ON ${hija === padre ? 'jefe' : padre}.${pk} = ${hija}.${fk}</code> ${texto}`);
        visitar('mapa', b.dataset.v, RELACIONES.length, b);
    }

    /* ---------- Cuatro tipos de JOIN ---------- */
    const CATALOGO = [
        ['Queso costeño 1 kg', 'Lácteos'], ['Suero atollabuey 500 g', 'Lácteos'], ['Arroz 5 kg', 'Granos'], ['Fríjol cargamanto 1 kg', 'Granos'],
        ['Panela x4', 'Granos'], ['Café molido 500 g', 'Bebidas'], ['Gaseosa 1.5 L', 'Bebidas'], ['Jabón en barra x3', 'Aseo'], ['Detergente 2 kg', 'Aseo'],
        ['Vela aromática', null], [null, 'Mascotas']
    ];
    const TIPOS = {
        INNER: ['Solo las parejas completas. La Vela y Mascotas desaparecen sin avisar.', 'Úsalo cuando solo te interesan los datos relacionados, como pedidos con su cliente.'],
        LEFT: ['Todos los productos, aunque no tengan categoría.', 'Úsalo cuando la pregunta diga «todos los…» o «incluso los que no…».'],
        RIGHT: ['Todas las categorías, aunque no tengan productos.', 'Es un LEFT JOIN visto al espejo. La mayoría de los equipos prefiere escribirlo como LEFT.'],
        FULL: ['Todo lo de ambos lados, con pareja o sin ella.', 'Úsalo para auditar: ¿qué quedó suelto en cada tabla? MySQL no lo tiene.']
    };
    function pintarTipo(v) {
        const dentro = f => (f[0] && f[1]) || (f[0] ? v === 'LEFT' || v === 'FULL' : v === 'RIGHT' || v === 'FULL');
        mostrar('#tipo-codigo', `<pre class="codigo chico"><code>${pintar(`SELECT pr.nombre, ca.nombre\nFROM productos pr\n${v} JOIN categorias ca\n  ON ca.id_categoria = pr.id_categoria;`)}</code></pre>`);
        mostrar('#tipo-texto', `<b>${TIPOS[v][0]}</b> ${TIPOS[v][1]}`);
        mostrar('#tipo-tabla', tabla(['producto', 'categoria'], CATALOGO, { clase: f => !dentro(f) ? 'fuera' : f[0] && f[1] ? '' : 'ojo' }));
        mostrar('#tipo-cuenta', `${CATALOGO.filter(dentro).length} filas en el resultado. Las tachadas quedaron por fuera.`);
    }

    /* ---------- LEFT JOIN cliente por cliente ---------- */
    const CLIENTES = [
        ['Tienda La Esquina', [ [101, 'Entregado'], [103, 'Entregado'], [108, 'Pendiente']]], ['Minimercado El Sinú', [ [102, 'Entregado'], [106, 'Entregado'], [110, 'Pendiente']]],
        ['Autoservicio Cereté', [ [104, 'Entregado'], [107, 'Cancelado']]], ['Granero San Pelayo', [ [105, 'Entregado']]], ['Tienda Doña Ana', [ [109, 'Entregado']]],
        ['Supermercado Sahagún', []], ['Tienda El Porvenir', []]
    ];
    let paso = 0;
    function pintarPaso() {
        const filas = CLIENTES.slice(0, paso).flatMap(([n, ps], i) => (ps.length ? ps.map(p => [n, String(p[0]), p[1], i]) : [ [n, null, null, i]]));
        $('#emp-clientes').innerHTML = tabla(['id', 'cliente'], CLIENTES.map((c, i) => [String(i + 1), c[0]]), { clase: (_, i) => i === paso - 1 ? 'ojo' : i < paso ? 'viva' : '' });
        $('#emp-tabla').innerHTML = tabla(['cliente', 'id_pedido', 'estado'], filas.length ? filas.map(f => f.slice(0, 3)) : [ ['…', '…', '…']], { clase: (_, i) => filas[i] && filas[i][3] === paso - 1 ? 'ojo' : '' });
        const c = CLIENTES[paso - 1];
        $('#emp-texto').innerHTML = !c ? 'El resultado está vacío. Pulsa <b>Siguiente cliente</b>.'
            : c[1].length ? `<b>${c[0]}</b> tiene ${c[1].length} ${c[1].length === 1 ? 'pedido: sale en 1 fila' : `pedidos: sale en ${c[1].length} filas`}.`
                : `<b>${c[0]}</b> no tiene pedidos. LEFT JOIN la conserva y completa con NULL.${paso === 7 ? ' Total: 12 filas.' : ''}`;
        $('[data-accion="emparejar"]').disabled = paso === CLIENTES.length;
    }
    function emparejar(b) {
        if (paso < CLIENTES.length) paso++;
        pintarPaso();
        if (paso === CLIENTES.length) descubrir('empareja', b);
    }

    /* ---------- ON o WHERE ---------- */
    const PENDIENTES = { 'Tienda La Esquina': '108', 'Minimercado El Sinú': '110' };
    function pintarFiltro(v) {
        const todas = CLIENTES.map(([n]) => [n, PENDIENTES[n] || null, PENDIENTES[n] ? 'Pendiente' : null]), enOn = v === 'ON';
        const filas = enOn ? todas : todas.filter(f => f[1]);
        mostrar('#fil-codigo', `<pre class="codigo chico"><code>${pintar(`SELECT c.nombre, p.id_pedido, p.estado\nFROM clientes c\nLEFT JOIN pedidos p\n  ON p.id_cliente = c.id_cliente\n${enOn ? ' AND' : 'WHERE'} p.estado = 'Pendiente';`)}</code></pre>`);
        const t = mostrar('#fil-texto', enOn ? '<b>Así sí.</b> La condición decide con quién se empareja, no quién se queda. Los 7 clientes siguen ahí.'
            : '<b>Cuidado.</b> WHERE actúa después y borra las filas con NULL. Tu LEFT JOIN se volvió un INNER JOIN.');
        t.classList.toggle('alerta', !enOn);
        mostrar('#fil-tabla', tabla(['cliente', 'id_pedido', 'estado'], filas, { extra: 'grande' }));
        mostrar('#fil-cuenta', `${filas.length} filas${enOn ? '' : ': se perdieron 5 clientes'}`);
    }

    /* ---------- De dos a seis tablas ---------- */
    const CADENA = [
        ['pedidos', [1, 8], 'Empiezas por la tabla central de la pregunta: un pedido, una fila.'],
        ['clientes', [2], 'Ahora sabes quién compró. Sigue siendo una fila.'],
        ['empleados', [3], 'Y quién lo atendió. Todo pedido tiene vendedor: INNER basta.'],
        ['detalle_pedido', [4], 'El pedido tiene tres líneas: el resultado pasa de 1 a 3 filas.'],
        ['productos', [5], 'Cada código de producto se convierte en un nombre.'],
        ['categorias', [6, 7], 'Con LEFT JOIN no pierdes la línea si un producto no tiene categoría. Seis tablas, cinco condiciones: siempre n − 1.']
    ];
    const LINEAS106 = [ ['3', 8, 'Arroz 5 kg', 'Granos'], ['5', 10, 'Café molido 500 g', 'Bebidas'], ['2', 10, 'Suero atollabuey 500 g', 'Lácteos']];
    let tablas = 1;
    function pintarCadena() {
        const cols = ['id_pedido'], base = ['106'];
        if (tablas > 1) { cols.push('cliente'); base.push('Minimercado El Sinú'); }
        if (tablas > 2) { cols.push('vendedor'); base.push('Sofía Mendoza'); }
        if (tablas > 3) cols.push('id_producto', 'cantidad');
        if (tablas > 4) cols.push('producto');
        if (tablas > 5) cols.push('categoria');
        const filas = tablas > 3 ? LINEAS106.map(l => base.concat(l.slice(0, tablas - 2))) : [base];
        const nuevas = { 1: [0], 2: [1], 3: [2], 4: [3, 4], 5: [5], 6: [6] }[tablas];
        mostrar('#cad-tabla', tabla(cols, filas, { vivas: nuevas, extra: 'grande' }));
        const puestas = CADENA.slice(0, tablas).flatMap(c => c[1]).concat(0);
        $$('#cad-codigo .linea').forEach(l => {
            l.classList.toggle('puesta', puestas.includes(+l.dataset.l));
            l.classList.toggle('activa', CADENA[tablas - 1][1].includes(+l.dataset.l) && +l.dataset.l !== 8);
        });
        $('#cad-cuentas').innerHTML = [ ['Tablas', tablas], ['Condiciones ON', tablas - 1], ['Filas', filas.length]].map(([t, n]) => `<div class="traza-dato"><span>${t}</span><b>${n}</b></div>`).join('');
        $('#cad-texto').innerHTML = `<b>${CADENA[tablas - 1][0]}.</b> ${CADENA[tablas - 1][2]}`;
        $('[data-accion="cadena"]').disabled = tablas === CADENA.length;
    }
    function cadena(b) {
        if (tablas < CADENA.length) tablas++;
        pintarCadena();
        if (tablas === CADENA.length) descubrir('cadena', b);
    }

    /* ---------- Autocombinación ---------- */
    const JEFES = [ ['Laura Petro', 'Gerente', null], ['Andrés Díaz', 'Jefe de ventas', 'Laura Petro'], ['Camila Ríos', 'Vendedora', 'Andrés Díaz'],
        ['Jorge Lara', 'Vendedor', 'Andrés Díaz'], ['Sofía Mendoza', 'Vendedora', 'Andrés Díaz'], ['Mario Ortega', 'Auxiliar de bodega', 'Laura Petro']];
    function pintarJefes(v) {
        const izq = v === 'LEFT';
        mostrar('#jef-codigo', `<pre class="codigo chico"><code>${pintar(`SELECT e.nombre, e.cargo, j.nombre AS jefe\nFROM empleados e\n${v} JOIN empleados j   -- j hace de jefe\n  ON j.id_empleado = e.id_jefe;`)}</code></pre>`);
        const t = mostrar('#jef-texto', izq ? '<b>Organización completa.</b> Laura aparece con jefe NULL: es la gerente y no le reporta a nadie.'
            : '<b>¿Y la gerente?</b> Laura no tiene jefe, así que no encuentra pareja y desaparece del listado.');
        t.classList.toggle('alerta', !izq);
        mostrar('#jef-tabla', tabla(['empleado', 'cargo', 'jefe'], JEFES, { clase: f => f[2] ? '' : izq ? 'ojo' : 'fuera', extra: 'grande' }));
        mostrar('#jef-cuenta', izq ? '6 filas: están todos' : '5 filas: falta la gerente');
    }

    /* =====================================================
       EVALUACIÓN
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Qué filas devuelve un INNER JOIN entre clientes y pedidos?', opciones: ['Solo los clientes que tienen al menos un pedido, junto con sus pedidos', 'Todos los clientes, tengan o no pedidos', 'Todos los pedidos y todos los clientes, con NULL donde falte', 'Solo los clientes que no tienen pedidos'], correcta: 0, bien: 'INNER JOIN conserva únicamente las filas que encuentran pareja.', mal: 'Recuerda qué pasó con la Vela y con Mascotas al usar INNER.', objetivo: 'o1' },
        { pregunta: 'Gerencia pide «todas las categorías, incluso las que aún no tienen productos». Partes de FROM categorias. ¿Qué usas?', opciones: ['INNER JOIN productos', 'LEFT JOIN productos', 'RIGHT JOIN productos', 'CROSS JOIN productos'], correcta: 1, bien: 'La tabla que quieres conservar completa está a la izquierda.', mal: 'Fíjate en qué lado del JOIN está la tabla que no quieres perder.', objetivo: 'o1' },
        { pregunta: 'Vas a comparar el inventario del sistema con un conteo físico y quieres ver lo que falta en cualquiera de las dos listas. ¿Qué JOIN conviene?', opciones: ['INNER JOIN', 'LEFT JOIN', 'FULL JOIN', 'CROSS JOIN'], correcta: 2, bien: 'FULL JOIN conserva lo que no tiene pareja en ambos lados.', mal: 'Necesitas conservar los huérfanos de las dos listas, no de una sola.', objetivo: 'o1' },
        { pregunta: 'En una consulta que une 5 tablas, ¿cuántas condiciones de unión necesitas como mínimo?', opciones: ['3', '5', '6', '4'], correcta: 3, bien: 'La regla es n − 1: para 5 tablas, 4 condiciones.', mal: 'Con dos tablas basta una condición; suma una por cada tabla nueva.', objetivo: 'o2' },
        { pregunta: 'Quieres todos los clientes y, al lado, solo sus pedidos cancelados. ¿Dónde va p.estado = \'Cancelado\'?', opciones: ['En el WHERE, después del LEFT JOIN', 'En el ON del LEFT JOIN, unido con AND', 'En el ORDER BY', 'En el SELECT'], correcta: 1, bien: 'Las condiciones sobre la tabla derecha de un LEFT JOIN van en el ON.', mal: 'Si el filtro actúa después del JOIN, borra a los clientes con NULL.', objetivo: 'o2' },
        { pregunta: 'JOIN clientes c ON c.id_cliente = p.___', respuesta: ['id_cliente'], bien: 'La clave foránea del pedido apunta a la clave primaria del cliente.', mal: 'Busca en pedidos la columna que guarda el código del cliente.', objetivo: 'o2' },
        { pregunta: 'Para encontrar los productos que nunca se vendieron haces LEFT JOIN con detalle_pedido. ¿Qué agregas en el WHERE?', opciones: ['d.id_producto = NULL', 'd.cantidad = 0', 'd.id_producto IS NULL', 'pr.id_producto IS NULL'], correcta: 2, bien: 'Es el patrón anti-join: quedan solo los que no encontraron pareja.', mal: 'NULL no se compara con =, y debes mirar la clave de la tabla derecha.', objetivo: 'o3' },
        { pregunta: 'En el listado de empleados con su jefe, la gerente no aparece. ¿Qué ocurrió?', opciones: ['Faltó un índice en id_jefe', 'Se usó INNER JOIN y ella no tiene jefe con quién emparejarse', 'Se usó el mismo alias dos veces', 'Su salario es mayor que el de los demás'], correcta: 1, bien: 'Su id_jefe es NULL. Con LEFT JOIN sí aparecería.', mal: 'Piensa qué valor tiene id_jefe para quien no le reporta a nadie.', objetivo: 'o3' }
    ];

    ova.arrancar({
        animaciones: { portada },
        acciones: {
            relacion, comprobar, responder, emparejar, cadena,
            tipo: b => { presionar(b); pintarTipo(b.dataset.v); visitar('tipos', b.dataset.v, 4, b); },
            'emparejar-otra': () => { paso = 0; pintarPaso(); },
            filtro: b => { presionar(b); pintarFiltro(b.dataset.v); visitar('filtro', b.dataset.v, 2, b); },
            'cadena-otra': () => { tablas = 1; pintarCadena(); },
            jefes: b => { presionar(b); pintarJefes(b.dataset.v); visitar('jefes', b.dataset.v, 2, b); }
        },
        alClic,
        alIniciar: () => {
            pintarTipo('INNER'); pintarPaso(); pintarFiltro('WHERE'); pintarCadena(); pintarJefes('INNER');
            ['[data-accion="tipo"]', '[data-accion="filtro"]', '[data-accion="jefes"]'].forEach(s => $(s).setAttribute('aria-pressed', 'true'));
        },
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Excelente! Ya sabes unir tablas sin perder a nadie por el camino.' } }
    });
})();
