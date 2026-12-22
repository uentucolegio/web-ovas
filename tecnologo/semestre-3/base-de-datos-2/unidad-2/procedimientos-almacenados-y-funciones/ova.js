/* =========================================================
   OVA Procedimientos almacenados y funciones
   Bases de Datos II · Unidad 2 · Familia Laboratorio de código
   El motor común (comun/motor.js) se encarga de la navegación, el
   progreso, las insignias y la evaluación. Aquí va lo propio del tema.
   Los datos salen de recursos/bd_distribuidora_sinu_u2.sql.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-bd2-u2-procedimientos-almacenados-y-funciones-v1',
        xpMax: 190,
        descubrimientos: ['viajes', 'cual', 'partes', 'clasifica', 'reporte', 'validar', 'falla'],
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
        cual: ['En un WHERE quieres comparar el total calculado de cada pedido con $300.000. ¿Qué creas para calcularlo?', ['Un procedimiento', 'Una función', 'Cualquiera de los dos'], 1, 'una función va dentro de una consulta. Un procedimiento se llama aparte, con CALL.', '¿cuál de los dos puede ir dentro de una consulta?'],
        partes: ['Una función solo suma los dos números que recibe y no lee ninguna tabla. ¿Qué promesa le corresponde?', ['STABLE', 'VOLATILE', 'IMMUTABLE'], 2, 'con los mismos números siempre da el mismo resultado y no depende de ninguna tabla.', 'repasa la explicación de STABLE: ¿qué pasa si nunca lee tablas?'],
        clasifica: ['Un cliente ha comprado $800.000 exactos. ¿Qué devuelve la función?', ['Plata', 'Oro', 'Bronce'], 0, '800.000 no es mayor que 800.000, así que pasa a la segunda pregunta: sí es mayor o igual que 200.000.', 'fíjate en el signo de la primera pregunta: es > y no >=.'],
        reporte: ['Ahora te piden las ventas de abril. ¿Qué cambias?', ['El código de la función', 'Las fechas de la llamada', 'Nada: hay que crear otra función'], 1, 'las fechas son parámetros. La función queda igual.', 'compara el código de las tres pestañas.'],
        validar: ['Piden 0 unidades del producto 99, que no existe. ¿Qué mensaje aparece?', ['El producto 99 no existe', 'Los dos mensajes', 'La cantidad debe ser mayor que cero'], 2, 'se detiene en la primera validación que falla y no llega a buscar el producto.', 'mira qué se revisa primero.'],
        falla: ['Aparece un error que tu procedimiento no sabe resolver. ¿Qué es mejor?', ['Dejar que llegue a la aplicación', 'Atraparlo y no hacer nada', 'Atraparlo y responder siempre 0'], 0, 'así alguien se entera y la operación no queda como si hubiera salido bien.', '¿qué pasa si la aplicación cree que todo salió bien?']
    };
    const MISIONES = {
        m1: { fin: '¡Funciones listas! Cada cálculo quedó con nombre y cualquiera puede usarlo en un SELECT.' },
        m2: { partes: 2, fin: '¡Proceso protegido! Buscar, validar y solo al final escribir: ese orden evita datos a medias.' },
        m3: { fin: '¡Traducción completa! Si entiendes la idea, cambiar de motor es cambiar palabras.' }
    };

    /* ---------- Viajes por la red ---------- */
    const VIAJES = ['SELECT stock, precio', 'INSERT pedido', 'INSERT detalle', 'UPDATE stock', 'COMMIT'];
    const iniciarViajes = recorrido('viajes', 6, i => {
        $('#via-app').innerHTML = VIAJES.map((v, k) => `<div class="viaje ${k + 1 < i ? 'hecho' : k + 1 === i ? 'ahora' : ''}">${k + 1}. ${v}<span>${k < i ? 'ida y vuelta' : '…'}</span></div>`).join('');
        $('#via-sp').innerHTML = `<div class="viaje ${i > 1 ? 'hecho' : i === 1 ? 'ahora' : ''}">CALL sp_registrar_pedido(…)<span>${i ? 'ida y vuelta' : '…'}</span></div>`
            + `<div class="dentro">${i ? 'Dentro de la base, sin salir a la red:' : 'Aquí adentro pasará todo:'}<br>valida · consulta · inserta · descuenta</div>`;
        $('#via-cuentas').innerHTML = datos([ ['Viajes de la app', i * 2], ['Con procedimiento', i ? 2 : 0]]);
        $('#via-texto').innerHTML = [
            'Cada instrucción va a la base y vuelve con una respuesta: son dos viajes.',
            'El procedimiento ya terminó: pidió todo con una sola llamada. La app apenas preguntó por el stock.',
            'La app crea el pedido y espera la respuesta.',
            'Otra espera. Si aquí se cae el internet, ¿qué pasa con el pedido a medias?',
            'Y cada aplicación de la empresa debe repetir estos mismos pasos sin equivocarse.',
            '<b>Diez viajes contra dos.</b> Si cada viaje tardara 20 ms, serían 200 ms contra 40 ms. Y la regla vive en un solo lugar.'][i];
    });

    /* ---------- Función o procedimiento ---------- */
    const CUAL = {
        sirve: [ ['-- ¿Cuánto suma el pedido 108?\nfn_total_pedido(108)', '<b>Calcular</b> y entregar una respuesta. Sirve para totales, clasificaciones y reportes.'],
            ['-- Registra la venta completa\nsp_registrar_pedido(6, 4, 3, 12)', '<b>Ejecutar un proceso</b> del negocio. Sirve para registrar un pedido o cerrar un mes.']],
        llama: [ ['SELECT id_pedido,\n       fn_total_pedido(id_pedido)\nFROM pedidos;', 'Va <b>dentro de una consulta</b>, igual que UPPER o SUM. Se puede usar en SELECT o en WHERE.'],
            ['CALL sp_registrar_pedido(6, 4, 3, 12);', 'Va <b>sola</b>, con CALL. No puedes meterla dentro de un SELECT.']],
        devuelve: [ ['RETURNS NUMERIC\nRETURNS VARCHAR\nRETURNS TABLE (…)', 'Casi siempre declara con <b>RETURNS</b> qué entrega: un valor, una fila o una tabla. Puede omitirlo si usa parámetros OUT o INOUT.'],
            ['INOUT p_id_pedido INTEGER\n  DEFAULT NULL', 'No lleva RETURNS. Si necesita entregar algo, usa <b>parámetros de salida</b> OUT o INOUT.']],
        commit: [ ['-- COMMIT  → no permitido', '<b>No.</b> Trabaja dentro de la transacción de quien la llamó.'],
            ['UPDATE pedidos SET …;\nCOMMIT;', '<b>Sí</b>, si la llamaste por fuera de un BEGIN. Es útil en procesos largos que guardan por partes.']]
    };
    const iniciarCual = explorar('cual', Object.keys(CUAL), v => ['#cua-fn', '#cua-sp'].forEach((s, k) =>
        mostrar(s, pre(CUAL[v][k][0]) + `<p>${CUAL[v][k][1]}</p>`)));

    /* ---------- Partes de una función ---------- */
    const marcar = (sel, ls) => $$(`${sel} .linea`).forEach(l => l.classList.toggle('activa', ls.includes(+l.dataset.l)));
    const PARTES = {
        param: [ [1], 'Es el <b>parámetro</b>: el dato que entregas al llamarla. El prefijo <code>p_</code> evita confundirlo con una columna.'],
        ret: [ [2], 'Promete <b>qué tipo de respuesta</b> entrega. Aquí, un número.'],
        vol: [ [4], 'Es una promesa al motor: <b>lee datos, pero no los cambia</b>. Si nunca leyera tablas, sería IMMUTABLE. Si modificara algo o diera algo distinto cada vez, como <code>random()</code>, sería VOLATILE.'],
        dol: [ [5, 10], 'Marcan <b>dónde empieza y termina</b> el cuerpo. Así puedes usar comillas adentro sin problema.'],
        coa: [ [6, 7], 'Sumar cero filas da NULL. Con esto, un pedido sin líneas <b>responde 0</b>. Compruébalo con el 999.']
    };
    const iniciarPartes = explorar('partes', Object.keys(PARTES), v => { marcar('#par-codigo', PARTES[v][0]); mostrar('#par-texto', PARTES[v][1]); });
    const TOTAL = { 105: ['Entregado', 194000], 108: ['Pendiente', 333600], 110: ['Pendiente', 211000], 999: ['no existe', 0] };
    const verTotal = v => mostrar('#par-total', `Pedido ${v} (${TOTAL[v][0]}): $${numero(TOTAL[v][1])}`);

    /* ---------- Clasificación de clientes ---------- */
    const CLIENTES = [
        ['Oro', 1348900, 5, 'La primera pregunta dio sí, así que las demás <b>ni se revisan</b>.'],
        ['Plata', 362400, 7, 'Su otro pedido, de $126.000, está cancelado: <b>no se suma</b>.'],
        ['Bronce', 133600, 9, 'Un solo pedido de $133.600. No alcanzó Plata, pero sí tiene compras.'],
        ['Sin compras', 0, 11, 'Nunca ha comprado. COALESCE convirtió el NULL en 0 y la función pudo responder.']
    ];
    const iniciarClasifica = explorar('clasifica', ['0', '1', '2', '3'], v => {
        const [cat, total, linea, texto] = CLIENTES[v], t = numero(total);
        marcar('#cla-codigo', [linea]);
        $('#cla-cuentas').innerHTML = datos([ ['v_total', '$' + t], ['Devuelve', cat]]);
        $('#cla-preguntas').innerHTML = `<div class="preguntas">${[ ['800.000', '>', 800000], ['200.000', '≥', 200000], ['0', '>', 0]].slice(0, +v + 1).map(([n, s], k) => `<div><span>¿${t} ${s} ${n}?</span><b>${k === +v ? 'Sí ✓' : 'No'}</b></div>`).join('')}</div>`;
        mostrar('#cla-texto', texto);
    });

    /* ---------- Reporte con parámetros ---------- */
    const REPORTE = {
        feb: ["'2026-02-01', '2026-02-28'", [ ['Camila Ríos', 2, 669200], ['Jorge Lara', 1, 535500], ['Sofía Mendoza', 1, 362400]], 'En febrero ganó Camila.'],
        mar: ["'2026-03-01', '2026-03-31'", [ ['Sofía Mendoza', 1, 480000], ['Jorge Lara', 2, 327600]], 'En marzo ganó Sofía. <b>Camila no aparece</b>: sus pedidos de marzo están cancelados o pendientes.'],
        dos: ["'2026-02-01', '2026-03-31'", [ ['Jorge Lara', 3, 863100], ['Sofía Mendoza', 2, 842400], ['Camila Ríos', 2, 669200]], 'Sumando los dos meses, el primero es Jorge. <b>No escribiste tres consultas</b>: solo cambiaste las fechas.']
    };
    const iniciarReporte = explorar('reporte', Object.keys(REPORTE), v => {
        mostrar('#rep-codigo', pre(`SELECT * FROM fn_ventas_por_vendedor(\n  ${REPORTE[v][0]})\nORDER BY ventas DESC;`));
        mostrar('#rep-tabla', tabla(['vendedor', 'pedidos', 'ventas'], REPORTE[v][1], { extra: 'grande' }));
        mostrar('#rep-texto', REPORTE[v][2]);
    });

    /* ---------- Validar antes de escribir ---------- */
    const VALIDAR = {
        bien: [3, '<span class="bien">NOTICE:  Pedido 111 registrado: 12 x producto 3</span>\n p_id_pedido\n-------------\n         111', 'Pasó las tres validaciones. El arroz bajó de 80 a <b>68</b> y el pedido quedó con el precio vigente.'],
        cero: [0, error('La cantidad debe ser mayor que cero: 0'), 'Se detuvo en la primera pregunta. <b>No se escribió nada.</b>'],
        nada: [1, error('El producto 99 no existe'), 'Buscó el producto y no lo encontró: la variable <code>FOUND</code> quedó en falso. <b>No se escribió nada.</b>'],
        mucho: [2, error('Stock insuficiente: hay 25 unidades y se piden 100'), 'El mensaje dice <b>qué falló y con qué valores</b>. No queda un pedido vacío: siguen los 10 de antes.']
    };
    const iniciarValidar = explorar('validar', Object.keys(VALIDAR), v => {
        const [hasta, salida, texto] = VALIDAR[v], est = k => k < hasta ? 'lista' : k === hasta ? 'mala' : 'apagada';
        $('#val-pruebas').innerHTML = flujo(['¿Cantidad mayor que 0?', '¿El producto existe?', '¿Alcanza el stock?'].map((t, k) => caja(t, est(k))));
        $('#val-escribe').innerHTML = flujo(['INSERT pedido', 'INSERT detalle', 'UPDATE stock'].map(t => caja(t, hasta === 3 ? 'lista' : 'apagada')));
        gsap.fromTo('#val-pruebas .fase', { y: 10, opacity: .3 }, { y: 0, opacity: 1, stagger: .15, duration: .3 });
        mostrar('#val-consola', salida);
        mostrar('#val-texto', texto).classList.toggle('alerta', hasta < 3);
    });

    /* ---------- Errores ---------- */
    const BUSCA = 'SELECT precio INTO STRICT v\nFROM productos\nWHERE id_producto = p_id;\nRETURN v;';
    const ATRAPA = "\n\nEXCEPTION\n  WHEN no_data_found THEN\n    RAISE NOTICE 'Producto % no encontrado,\n      se devuelve 0', p_id;\n    RETURN 0;";
    const FALLA = {
        ok: [BUSCA + ATRAPA, 'SELECT fn_precio_seguro(3);\n\n 24500.00', '<code>INTO STRICT</code> exige encontrar <b>exactamente una fila</b>. La encontró, así que la sección EXCEPTION no se usa.'],
        sin: [BUSCA, 'SELECT fn_precio(99);\n\n' + error('query returned no rows'), 'Sin manejador, el error <b>detiene todo</b> y llega hasta la aplicación. Muchas veces eso es lo correcto.', 1],
        con: [BUSCA + ATRAPA, 'SELECT fn_precio_seguro(99);\n\nNOTICE:  Producto 99 no encontrado, se devuelve 0\n 0', 'Atrapó <b>un error que sabe resolver</b>, avisó y respondió 0 en vez de fallar.'],
        calla: ['-- dentro de un procedimiento\nUPDATE productos SET …;\nINSERT INTO pedidos …;\n\nEXCEPTION\n  WHEN others THEN\n    NULL;   -- no hace nada', 'CALL', '<b>Peligroso.</b> Hubo un error, pero la aplicación cree que todo salió bien. Atrapa solo lo que sabes cómo resolver.', 1]
    };
    const iniciarFalla = explorar('falla', Object.keys(FALLA), v => {
        const [sql, salida, texto, alerta] = FALLA[v];
        mostrar('#fal-codigo', pre(sql)); mostrar('#fal-consola', salida);
        mostrar('#fal-texto', texto).classList.toggle('alerta', !!alerta);
    });

    /* =====================================================
       EVALUACIÓN
       ===================================================== */
    const QUIZ = [
        { pregunta: 'Quieres mostrar el total de cada pedido dentro de un SELECT. ¿Qué creas?', opciones: ['Un procedimiento', 'Una función', 'Una tabla nueva', 'Un índice'], correcta: 1, bien: 'Las funciones se usan dentro de las consultas, como SUM o UPPER.', mal: '¿Cuál de las dos rutinas puede ir dentro de una consulta?', objetivo: 'o1' },
        { pregunta: 'Para ejecutar un procedimiento escribes: ___ sp_registrar_pedido(6, 4, 3, 12);', respuesta: ['CALL'], bien: 'CALL va sola, como una instrucción independiente.', mal: 'Es la palabra inglesa para «llamar».', objetivo: 'o1' },
        { pregunta: 'Un proceso largo debe confirmar su trabajo por partes con COMMIT. ¿Dónde lo programas?', opciones: ['En una función SQL', 'En una función que devuelve tabla', 'En una vista', 'En un procedimiento'], correcta: 3, bien: 'Solo el procedimiento puede usar COMMIT, si se llama por fuera de un BEGIN.', mal: 'Una función trabaja dentro de la transacción de quien la llama.', objetivo: 'o1' },
        { pregunta: 'En fn_categoria_cliente, ¿qué hace SELECT … INTO v_total?', opciones: ['Guarda el resultado en una variable', 'Crea una tabla llamada v_total', 'Inserta una fila en pedidos', 'Muestra el total en pantalla'], correcta: 0, bien: 'Después la variable se usa en los IF.', mal: 'El prefijo v_ te dice qué es v_total.', objetivo: 'o2' },
        { pregunta: 'El reporte debe cambiar según las fechas que escriba el usuario. ¿Qué usas?', opciones: ['Una vista normal', 'Una vista materializada', 'Una función con RETURNS TABLE', 'Una tabla por cada mes'], correcta: 2, bien: 'Es como una consulta guardada, pero con parámetros.', mal: '¿Cuál de estas opciones acepta parámetros?', objetivo: 'o2' },
        { pregunta: 'Con v_total = 200000, ¿qué devuelve la función? (Oro si es mayor que 800.000; Plata si es mayor o igual que 200.000; Bronce si es mayor que 0)', opciones: ['Oro', 'Bronce', 'Plata', 'Sin compras'], correcta: 2, bien: 'El «mayor o igual» incluye los 200.000 exactos.', mal: 'Revisa el símbolo de la segunda condición: >=.', objetivo: 'o2' },
        { pregunta: '¿Por qué sp_registrar_pedido valida antes del primer INSERT?', opciones: ['Para no empezar a escribir algo que no se podrá terminar', 'Porque INSERT no funciona después de un IF', 'Para que el pedido quede más barato', 'Porque las validaciones no pueden ir al final del archivo'], correcta: 0, bien: 'Si algo está mal, se detiene antes de tocar los datos.', mal: 'Recuerda qué pasó al pedir 100 detergentes.', objetivo: 'o3' },
        { pregunta: 'Un compañero escribe WHEN others THEN NULL «para que nunca falle». ¿Cuál es el problema?', opciones: ['El procedimiento se vuelve más lento', 'PostgreSQL no permite esa línea', 'Se borran los datos de la tabla', 'El error desaparece y nadie se entera de que algo salió mal'], correcta: 3, bien: 'Captura solo los errores que sabes resolver y deja que los demás lleguen a la aplicación.', mal: 'Piensa qué verá la aplicación si el error se queda callado.', objetivo: 'o3' }
    ];

    ova.arrancar({
        animaciones: { portada },
        acciones: { comprobar, responder, ...ACC, total: b => { presionar(b); verTotal(b.dataset.v); } },
        alClic,
        alIniciar: () => {
            [iniciarViajes, iniciarCual, iniciarPartes, iniciarClasifica, iniciarReporte, iniciarValidar, iniciarFalla].forEach(f => f());
            $('[data-accion="total"]').setAttribute('aria-pressed', 'true'); verTotal('105');
        },
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Excelente! Ya puedes enseñarle a tu base de datos cómo trabajar.' } }
    });
})();
