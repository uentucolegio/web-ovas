/* =========================================================
   OVA Usuarios, roles y privilegios
   Bases de Datos II · Unidad 3 · Familia Laboratorio de código
   El motor común (comun/motor.js) se encarga de la navegación, el
   progreso, las insignias y la evaluación. Aquí va lo propio del tema.
   Los datos salen de recursos/bd_distribuidora_sinu_u3.sql.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-bd2-u3-usuarios-roles-y-privilegios-v1',
        xpMax: 190,
        descubrimientos: ['quien', 'roles', 'matriz', 'zapatos', 'resumen', 'filas', 'cierre'],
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
        roles: ['Un auditor pasa al área de ventas. ¿Qué haces?', ['Le quitas rol_auditor y le das rol_vendedor', 'Le copias los permisos de Camila, uno por uno', 'Le das rol_vendedor y le dejas el otro'], 0, 'sale de un grupo y entra al otro. No queda ningún permiso viejo.', '¿qué pasa si conserva permisos que ya no le tocan?'],
        matriz: ['Mario, de bodega, intenta registrar un pedido nuevo. ¿Qué pasa?', ['Se registra, pero sin precio', 'Se registra: puede ver pedidos', 'Se rechaza: solo puede leer pedidos'], 2, 'leer y agregar son permisos distintos. Bodega no tiene INSERT en pedidos.', 'mira la columna Agregar en la fila de pedidos.'],
        zapatos: ['Camila escribe SELECT * FROM empleados. ¿Qué recibe?', ['Todas las columnas menos el salario', 'Un error de permiso', 'Cero filas'], 1, 'el asterisco también pide el salario, y una sola columna sin permiso hace que se rechace todo.', 'el asterisco pide todas las columnas.'],
        resumen: ['Andrés no puede leer las tablas de ventas. ¿Por qué la función sí le da los totales?', ['Porque la función usa los permisos de su dueño', 'Porque la función le da SELECT sobre las tablas', 'Porque Andrés es superusuario'], 0, 'eso es SECURITY DEFINER. Andrés recibe el resultado, pero sigue sin acceso a las tablas.', '¿con los permisos de quién se ejecuta?'],
        filas: ['Sofía también es vendedora y atendió los pedidos 104, 106 y 108. Si ejecuta la misma consulta, ¿cuántos ve?', ['10', '0', '3'], 2, 'la política le muestra solo los pedidos con su número de empleada.', 'la política es la misma de Camila y Jorge.']
    };
    const MISIONES = {
        m1: { fin: '¡Diana ya puede trabajar! Con cuatro permisos justos y ni uno de más.' },
        m2: { fin: '¡Auditoría terminada! Encontraste un hueco que a simple vista no se notaba.' },
        m3: { fin: '¡Contactos protegidos! El permiso abre la puerta y la política decide qué filas se ven.' }
    };

    /* ---------- Autenticar y autorizar ---------- */
    const iniciarQuien = decision('quien', [
        ['Camila escribe su usuario y su contraseña para conectarse.', 'auten', 'La base comprueba que sí es ella.', 'todavía no ha pedido ningún dato: apenas está entrando.'],
        ['Mario ya está conectado. Intenta cambiar un precio y aparece <code>permission denied</code>.', 'autor', 'La base sabe quién es, pero ese cambio no le corresponde.', 'ya entró. Lo que falló fue la acción.'],
        ['El último día de Mario, que es contratista, es el 30 de junio de 2027. El 1 de julio su contraseña ya venció y no puede entrar.', 'auten', 'Sin una contraseña válida no puede demostrar quién es.', 'el problema está en la puerta de entrada.'],
        ['Laura puede leer los salarios. Camila, no.', 'autor', 'Las dos entran, pero con permisos distintos.', 'las dos ya están adentro. ¿Qué las diferencia?']
    ]);

    /* ---------- Roles frente a personas ---------- */
    const DAR = `GRANT SELECT ON productos, categorias,
  clientes TO sofia;
GRANT SELECT, INSERT ON pedidos,
  detalle_pedido TO sofia;
GRANT SELECT (id_empleado, nombre, cargo,
  id_jefe) ON empleados TO sofia;`;
    const ROLES = {
        llega: [DAR, 'GRANT rol_vendedor TO sofia;', 8, 1, 'Sofía necesita <b>8 privilegios</b> sobre tablas. Uno por uno es fácil olvidar alguno. Con el rol, los recibe todos de una vez.'],
        cambia: [`-- quitar lo de ventas (8)
REVOKE SELECT ON productos … FROM jorge;
…
-- dar lo de bodega (5)
GRANT UPDATE (stock) ON productos TO jorge;
…`, 'REVOKE rol_vendedor FROM jorge;\nGRANT rol_bodega TO jorge;', 13, 2, 'Si olvidas quitarle algo, Jorge sigue con permisos que <b>ya no le tocan</b>. Con roles, sale de un grupo y entra al otro.'],
        tabla: [`GRANT SELECT ON promociones TO camila;
GRANT SELECT ON promociones TO jorge;
GRANT SELECT ON promociones TO sofia;`, 'GRANT SELECT ON promociones\n  TO rol_vendedor;', 3, 1, 'Con 3 vendedores no parece mucho. <b>Imagina 300.</b> Al rol se le da una vez y llega a todos.']
    };
    const iniciarRoles = explorar('roles', Object.keys(ROLES), v => {
        const [sin, con, a, b, texto] = ROLES[v];
        mostrar('#rol-sin', pre(sin)); mostrar('#rol-con', pre(con));
        $('#rol-cuentas').innerHTML = datos([ ['Cambios sin rol', a], ['Cambios con rol', b]]);
        mostrar('#rol-texto', texto);
    });

    /* ---------- Matriz de permisos ---------- */
    const TABLAS = ['productos', 'clientes', 'pedidos', 'detalle_pedido', 'empleados', 'contactos', 'auditoria'];
    const MATRIZ = {
        ven: ['S - -', 'S - -', 'S S -', 'S S -', 'C - -', '- - -', '- - -', "GRANT SELECT ON productos, categorias,\n  clientes TO rol_vendedor;\nGRANT SELECT, INSERT\n  ON pedidos, detalle_pedido\n  TO rol_vendedor;", 'Consulta el catálogo y registra pedidos. De <b>empleados</b> solo ve cuatro columnas: el salario queda oculto.'],
        bod: ['S - K', '- - -', 'S - -', 'S - -', 'C - -', '- - -', '- - -', "GRANT SELECT, UPDATE (stock)\n  ON productos TO rol_bodega;\nGRANT SELECT\n  ON pedidos, detalle_pedido\n  TO rol_bodega;", 'Un permiso puede ser para <b>una sola columna</b>. Mario ajusta el inventario, pero no puede tocar el precio.'],
        ger: ['S - -', 'S - -', 'S - -', 'S - -', 'S - -', 'S - -', 'S - -', 'GRANT SELECT\n  ON ALL TABLES IN SCHEMA public\n  TO rol_gerencia;', 'Laura lo consulta <b>todo</b>, pero no modifica nada. Ser la jefa no significa poder borrar.'],
        aud: ['- - -', '- - -', '- - -', '- - -', '- - -', '- - -', 'S - -', 'GRANT SELECT\n  ON auditoria, historial_precios\n  TO rol_auditor;', 'Andrés revisa los registros de cambios. Para los totales de venta usará <b>otro camino</b>, dos láminas más adelante.']
    };
    const SIGNO = { S: ['si', '✓'], '-': ['no', '—'], C: ['si', '4 columnas'], K: ['si', 'solo stock'] };
    const iniciarMatriz = explorar('matriz', Object.keys(MATRIZ), v => {
        const m = MATRIZ[v];
        $('#mat-tabla').innerHTML = `<div class="caja-tabla" tabindex="0" role="region" aria-label="Permisos del cargo"><table class="sql grande"><thead><tr><th>Tabla</th><th>Leer</th><th>Agregar</th><th>Cambiar</th></tr></thead><tbody>${TABLAS.map((t, i) =>
            `<tr><td>${t}</td>${m[i].split(' ').map(x => `<td class="${SIGNO[x][0]}">${SIGNO[x][1]}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
        mostrar('#mat-codigo', pre(m[7])); mostrar('#mat-texto', m[8]);
    });

    /* ---------- Actuar como otra persona ---------- */
    const ZAPATOS = {
        c1: ['camila', 'SELECT nombre, precio FROM productos\nWHERE id_producto = 3;', '   nombre   |  precio\n------------+----------\n Arroz 5 kg | 24500.00', 'Permitido. Para vender necesita conocer los precios.'],
        c2: ['camila', 'UPDATE productos SET precio = 1000\nWHERE id_producto = 3;', error('permission denied for table productos'), 'Negado. Camila tiene SELECT en productos, pero nadie le dio UPDATE.', 1],
        c3: ['camila', 'SELECT nombre, salario FROM empleados;', error('permission denied for table empleados'), 'Negado. Basta pedir <b>una columna sin permiso</b> para que se rechace toda la consulta. Por eso aquí también falla <code>SELECT *</code>.', 1],
        c4: ['camila', 'SELECT nombre, cargo FROM empleados\nWHERE id_empleado = 3;', '   nombre    |   cargo\n-------------+-----------\n Camila Ríos | Vendedora', 'Permitido. Pidió solo columnas que sí puede ver.'],
        m1: ['mario', 'UPDATE productos SET stock = stock + 20\nWHERE id_producto = 3;', 'UPDATE 1', 'Permitido. Llegó mercancía y Mario ajusta el inventario.'],
        m2: ['mario', 'UPDATE productos SET precio = 1000\nWHERE id_producto = 3;', error('permission denied for table productos'), 'Negado. Es la misma tabla, pero su permiso es solo para la columna <b>stock</b>.', 1]
    };
    const iniciarZapatos = explorar('zapatos', Object.keys(ZAPATOS), v => {
        const [quien, sql, sale, texto, alerta] = ZAPATOS[v];
        mostrar('#zap-codigo', pre(`SET ROLE ${quien};\n\n${sql}`)); mostrar('#zap-consola', sale);
        mostrar('#zap-texto', texto).classList.toggle('alerta', !!alerta);
    });

    /* ---------- SECURITY DEFINER ---------- */
    const RESUMEN = {
        tabla: ['SET ROLE andres;\n\nSELECT COUNT(*) FROM detalle_pedido;', error('permission denied for table detalle_pedido'), [caja('Andrés', 'mala', 'sus permisos'), caja('detalle_pedido', 'apagada', 'cerrada')], 'Con GRANT sobre la tabla solo hay dos opciones: o ve todo el detalle, o no ve nada.', 1],
        fn: ['SET ROLE andres;\n\nSELECT * FROM fn_resumen_ventas_mes(2026, 3)\nORDER BY total DESC;', '   vendedor    |   total\n---------------+-----------\n Sofía Mendoza | 813600.00\n Jorge Lara    | 327600.00\n Camila Ríos   | 211000.00', [caja('Andrés', 'lista', 'la llama'), caja('Función', 'lista', 'permisos del dueño'), caja('Tablas', 'lista', 'las lee')], '<code>SECURITY DEFINER</code> hace que la función use los permisos de <b>su propietario</b>. Es como pedir algo en el mostrador: no entras a la bodega. Siempre se le fija el <code>search_path</code>, para que nadie la engañe con tablas falsas.'],
        cam: ['REVOKE EXECUTE ON FUNCTION\n  fn_resumen_ventas_mes(INT, INT) FROM PUBLIC;\n\nSET ROLE camila;\nSELECT * FROM fn_resumen_ventas_mes(2026, 3);', error('permission denied for function\n        fn_resumen_ventas_mes'), [caja('Camila', 'mala', 'sin EXECUTE'), caja('Función', 'apagada', 'cerrada')], 'En PostgreSQL, toda función nueva <b>la puede ejecutar cualquiera</b>. Por eso primero se le quita a PUBLIC y luego se le da solo a <code>rol_auditor</code>.']
    };
    const iniciarResumen = explorar('resumen', Object.keys(RESUMEN), v => {
        const [sql, sale, cajas, texto, alerta] = RESUMEN[v];
        mostrar('#res-codigo', pre(sql)); mostrar('#res-consola', sale);
        $('#res-flujo').innerHTML = flujo(cajas);
        mostrar('#res-texto', texto).classList.toggle('alerta', !!alerta);
    });

    /* ---------- Seguridad por filas ---------- */
    const PEDIDOS = [ [101, 'Camila', 'Entregado'], [102, 'Camila', 'Entregado'], [103, 'Jorge', 'Entregado'], [104, 'Sofía', 'Entregado'], [105, 'Jorge', 'Entregado'], [106, 'Sofía', 'Entregado'], [107, 'Camila', 'Cancelado'], [108, 'Sofía', 'Pendiente'], [109, 'Jorge', 'Entregado'], [110, 'Camila', 'Pendiente']]
        .map(([n, ...r]) => [String(n), ...r]);
    const VEN = 'SELECT id_pedido, id_empleado, estado\nFROM pedidos;';
    const FILAS = {
        camila: ['camila', VEN, f => f[1] === 'Camila', 'Camila no escribió ningún WHERE, pero solo recibe <b>sus</b> pedidos. El filtro lo puso la política, y <code>fn_id_empleado_de</code> traduce su usuario al número 3.'],
        jorge: ['jorge', VEN, f => f[1] === 'Jorge', 'La orden es idéntica a la de Camila. Cambió quién la ejecuta.'],
        laura: ['laura', VEN, () => true, 'Gerencia tiene otra política: <code>USING (true)</code>. Sin ella, Laura tendría permiso de leer, pero vería <b>cero filas</b>.'],
        andres: ['andres', VEN, null, 'Aquí ni siquiera se revisan las filas. <b>Primero va el permiso</b> (GRANT) y después la política.', 1],
        otro: ['camila', "INSERT INTO pedidos (id_cliente,\n  id_empleado, fecha, estado)\nVALUES (2, 4, '2026-04-02', 'Pendiente');", null, 'El 4 es Jorge. <b>USING</b> filtra lo que ves; <b>WITH CHECK</b> revisa lo que escribes. Nadie puede cargarle una venta a otro.', 1]
    };
    const iniciarFilas = explorar('filas', Object.keys(FILAS), v => {
        const [quien, sql, ve, texto, alerta] = FILAS[v];
        mostrar('#fil-codigo', pre(`SET ROLE ${quien};\n${sql}`));
        const filas = ve ? PEDIDOS.filter(ve) : [];
        $('#fil-cuenta').textContent = ve ? `Ve ${filas.length} de 10 pedidos` : 'Orden rechazada';
        mostrar('#fil-tabla', ve ? tabla(['id_pedido', 'id_empleado', 'estado'], filas.map(([n, v, e]) => [n, { Camila: '3 (Camila)', Jorge: '4 (Jorge)', 'Sofía': '5 (Sofía)' }[v], e]))
            : `<pre class="consola corta">${error(v === 'andres' ? 'permission denied for table pedidos' : 'new row violates row-level security\n        policy for table "pedidos"')}</pre>`);
        mostrar('#fil-texto', texto).classList.toggle('alerta', !!alerta);
    });

    /* ---------- Quitar permisos ---------- */
    const iniciarCierre = decision('cierre', [
        ['Es el cierre del mes. Durante dos días ningún vendedor debe registrar pedidos.', 'rev', '<code>REVOKE INSERT ON pedidos FROM rol_vendedor;</code> Un solo cambio en el rol afecta a todos. Después se devuelve con GRANT.', 'hay que quitar un permiso, no sacar a las personas.'],
        ['Jorge se fue de la empresa. No debe volver a entrar, pero la auditoría tiene que conservar su nombre.', 'nol', '<code>ALTER ROLE jorge NOLOGIN;</code> Es mejor que borrarlo: los registros siguen apuntando a alguien que existe.', 'su rol debe existir, pero sin poder conectarse.'],
        ['Mañana crearán la tabla <code>metas_venta</code>. Laura debe poder leerla sin que nadie se acuerde de darle permiso.', 'def', 'Define los permisos de las tablas <b>que se creen después</b>. <code>ON ALL TABLES</code> solo cubre las que ya existen.', 'se trata de un permiso para algo que todavía no existe.'],
        ['Llega un contratista que trabajará solo hasta el 30 de junio.', 'val', "<code>VALID UNTIL '2027-07-01'</code>. Desde el 1 de julio su contraseña deja de servir, sin que nadie tenga que acordarse.", 'ya sabes la fecha de salida desde el primer día.']
    ]);

    /* =====================================================
       EVALUACIÓN
       ===================================================== */
    const QUIZ = [
        { pregunta: 'Escribiste bien tu contraseña, pero al consultar una tabla aparece «permission denied». ¿Qué falló?', opciones: ['La autenticación', 'La conexión a internet', 'La autorización', 'La copia de seguridad'], correcta: 2, bien: 'Ya demostraste quién eres. Lo que falta es el permiso.', mal: 'Sí lograste entrar. Piensa en qué vino después.', objetivo: 'o1' },
        { pregunta: 'En PostgreSQL, ¿qué convierte a un rol en un usuario que puede conectarse?', opciones: ['El atributo LOGIN', 'Ser dueño de una tabla', 'Tener SELECT', 'Pertenecer a PUBLIC'], correcta: 0, bien: 'Usuario y rol son lo mismo: el usuario lleva LOGIN.', mal: 'Los roles de grupo llevan justo lo contrario: NOLOGIN.', objetivo: 'o1' },
        { pregunta: 'Ana creó la tabla notas. Además del superusuario, ¿quién puede borrar esa tabla?', opciones: ['Cualquiera que tenga SELECT', 'Todos los roles', 'Nadie', 'Ana, porque es la propietaria'], correcta: 3, bien: 'Quien crea el objeto es su propietario y decide sobre él.', mal: 'Piensa en quién la creó.', objetivo: 'o1' },
        { pregunta: 'Un practicante solo debe consultar el horario de clases. ¿Qué le das?', opciones: ['El usuario postgres, por unos días', 'Un rol con SELECT sobre esa tabla', 'ALL PRIVILEGES sobre esa tabla', 'La contraseña de un compañero'], correcta: 1, bien: 'Es el mínimo privilegio: justo lo que necesita.', mal: 'Dale solo lo que necesita para esa tarea.', objetivo: 'o2' },
        { pregunta: 'Completa la orden que concede el permiso: ___ SELECT ON clientes TO rol_vendedor;', respuesta: ['GRANT'], bien: 'GRANT concede y REVOKE retira.', mal: 'Es la orden contraria a REVOKE.', objetivo: 'o2' },
        { pregunta: 'Entran 20 vendedores nuevos con los mismos permisos. ¿Qué es lo más práctico?', opciones: ['Darles una sola cuenta compartida', 'Copiar los GRANT 20 veces', 'Hacerlos miembros de un rol de grupo', 'Darles permisos a PUBLIC'], correcta: 2, bien: 'El rol ya tiene los permisos. Cada persona solo entra al grupo.', mal: 'Los permisos se dan al cargo, no a la persona.', objetivo: 'o2' },
        { pregunta: 'Activas la seguridad por filas en una tabla. Un rol con SELECT no aparece en ninguna política. ¿Qué ve?', opciones: ['Ninguna fila', 'Todas las filas', 'Solo la primera fila', 'La contraseña de los demás'], correcta: 0, bien: 'Con RLS activa, lo que no se permite queda oculto.', mal: 'Recuerda por qué Laura necesitaba su propia política.', objetivo: 'o3' },
        { pregunta: 'Alguien debe ver el promedio de notas del curso, pero no la nota de cada estudiante. ¿Qué usas?', opciones: ['SELECT sobre la tabla de notas', 'Una función SECURITY DEFINER con el promedio', 'El atributo SUPERUSER', 'Una copia de la tabla por correo'], correcta: 1, bien: 'Entrega el resultado sin abrir la tabla.', mal: 'Necesita un resultado, no la tabla. Piensa en el caso de Andrés.', objetivo: 'o3' }
    ];

    ova.arrancar({
        animaciones: { portada },
        acciones: { comprobar, responder, ...ACC },
        alClic,
        alIniciar: () => [iniciarQuien, iniciarRoles, iniciarMatriz, iniciarZapatos, iniciarResumen, iniciarFilas, iniciarCierre].forEach(f => f()),
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Excelente! Ya sabes repartir las llaves sin entregar la casa.' } }
    });
})();
