/* =========================================================
   OVA Disparadores (triggers) para reglas de negocio y auditoría
   Bases de Datos II · Unidad 2 · Familia Laboratorio de código
   El motor común (comun/motor.js) se encarga de la navegación, el
   progreso, las insignias y la evaluación. Aquí va lo propio del tema.
   Los datos salen de recursos/bd_distribuidora_sinu_u2.sql.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-bd2-u2-disparadores-reglas-y-auditoria-v1',
        xpMax: 190,
        descubrimientos: ['historial', 'momentos', 'oldnew', 'portero', 'cascada', 'camara', 'donde'],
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
        oldnew: ['Al borrar un cliente quieres copiar su nombre en un historial. ¿De dónde lo tomas?', ['De NEW.nombre', 'De OLD.nombre', 'De cualquiera de los dos'], 1, 'en un DELETE solo existe la fila vieja.', 'después de borrar, ¿queda una fila nueva?'],
        camara: ['En la auditoría hay una fila con contenido en datos_antes y también en datos_despues. ¿Qué operación fue?', ['Un INSERT', 'Un DELETE', 'Un UPDATE'], 2, 'solo al cambiar una fila existen las dos versiones.', '¿en cuál operación hay un antes y un después?']
    };
    const MISIONES = {
        m1: { fin: '¡Puerta vigilada! Si la regla cabe en un CHECK, usa el CHECK. Si compara con el pasado, usa un disparador.' },
        m2: { fin: '¡Bodega cuadrada! Crear, cambiar y borrar una línea siempre deja el inventario correcto.' },
        m3: { fin: '¡Caso resuelto! Grabas cada cambio, sabes leerlo y limitas quién puede tocar la grabación.' }
    };

    /* ---------- Historial de precios ---------- */
    const CAMBIOS = [
        ['-- Todavía no has cambiado nada', 'El historial está vacío. Haz el primer cambio.'],
        ['UPDATE productos SET precio = 23000\nWHERE id_producto = 1;', 'Cambiaste un precio y apareció <b>una fila</b>. Tú no escribiste en el historial.'],
        ['UPDATE productos SET stock = 45\nWHERE id_producto = 1;', 'Cambió el stock, no el precio. <code>UPDATE OF precio</code> hace que el disparador <b>ni se mueva</b>.'],
        ['UPDATE productos SET precio = precio * 1.10\nWHERE id_categoria = 3;', 'Una sola instrucción, <b>dos filas nuevas</b>: una por cada bebida, porque es FOR EACH ROW.']
    ];
    const HISTORIAL = [ ['Queso costeño 1 kg', 22000, 23000], ['Café molido 500 g', 18900, 20790], ['Gaseosa 1.5 L', 5200, 5720]];
    const iniciarHistorial = recorrido('historial', 4, i => {
        const n = [0, 1, 1, 3][i];
        mostrar('#his-codigo', pre(CAMBIOS[i][0]));
        $('#his-tabla').innerHTML = n ? tabla(['producto', 'antes', 'nuevo', 'usuario'], HISTORIAL.slice(0, n).map(f => [...f, 'postgres']), { extra: 'grande', clase: (f, k) => (i === 1 || (i === 3 && k > 0)) ? 'queda' : '' }) : '<p class="no-existe">Sin registros</p>';
        mostrar('#his-texto', CAMBIOS[i][1]);
    });

    /* ---------- Momentos ---------- */
    const MOMENTOS = [ ['BEFORE', 'instrucción'], ['BEFORE', 'fila 1'], ['Se escribe', 'fila 1'], ['BEFORE', 'fila 2'], ['Se escribe', 'fila 2'], ['AFTER', 'fila 1'], ['AFTER', 'fila 2'], ['AFTER', 'instrucción']];
    const iniciarMomentos = recorrido('momentos', 9, i => {
        const c = MOMENTOS.map(([t, n], k) => caja(t, k + 1 < i ? 'lista' : k + 1 === i ? 'viva' : '', n));
        $('#mom-flujo').innerHTML = flujo(c.slice(0, 4)) + flujo(c.slice(4));
        const fila = [1, 3, 5, 6].filter(k => k < i).length, inst = [0, 7].filter(k => k < i).length;
        $('#mom-cuentas').innerHTML = datos([ ['Por fila', fila], ['Por instrucción', inst]]);
        mostrar('#mom-texto', [
            'El UPDATE va a empezar. Los disparadores esperan su turno.',
            '<b>Una vez por instrucción</b>, antes de todo. Aquí no hay OLD ni NEW.',
            'Antes de escribir la fila 1. Es el momento de <b>validar o corregir</b>.',
            'La fila 1 se escribe en la tabla.',
            'Ahora le toca a la fila 2: el portero revisa <b>cada fila</b>.',
            'La fila 2 se escribe. Ya no se puede corregir aquí.',
            'Con todo escrito, es el momento de <b>reaccionar</b>: historial, inventario, auditoría.',
            'Lo mismo para la fila 2.',
            '<b>Cuatro veces por fila, dos por instrucción.</b> Con mil filas serían dos mil contra las mismas dos.'][i]);
    });

    /* ---------- OLD y NEW ---------- */
    const fila = (a, b, viva) => tabla(['columna', 'valor'], [ ['nombre', a], ['precio', b]], { extra: 'grande', clase: (f, k) => viva && k === 1 ? 'queda' : '' });
    const nadie = t => `<p class="no-existe">No existe: ${t}</p>`;
    const OLDNEW = {
        ins: ["INSERT INTO productos VALUES (11, 'Aceite 1 L', 2, 14500, 30);", nadie('la fila es nueva'), fila('Aceite 1 L', 14500), 'En un INSERT solo hay <b>NEW</b>: antes no había nada.'],
        upd: ['UPDATE productos SET precio = 23000 WHERE id_producto = 1;', fila('Queso costeño 1 kg', 22000), fila('Queso costeño 1 kg', 23000, true), 'En un UPDATE están <b>las dos</b>. Por eso puedes comparar y decir cuánto cambió.'],
        del: ['DELETE FROM clientes WHERE id_cliente = 8;', tabla(['columna', 'valor'], [ ['nombre', 'Tienda Nueva Era'], ['ciudad', 'Planeta Rica']], { extra: 'grande' }), nadie('la fila se va'), 'En un DELETE solo queda <b>OLD</b>: es tu última oportunidad de guardar lo que había.']
    };
    const iniciarOldNew = explorar('oldnew', Object.keys(OLDNEW), v => {
        ['#old-codigo', '#old-vieja', '#old-nueva', '#old-texto'].forEach((s, k) => mostrar(s, k ? OLDNEW[v][k] : pre(OLDNEW[v][0], 'chico envuelve')));
    });

    /* ---------- El portero ---------- */
    const PROBADO = new Set();
    const iniciarPortero = () => {
        const p = +$('#precio').value;
        $('#pre-valor').textContent = '$' + numero(p);
        $('#pre-cuentas').innerHTML = datos([ ['Precio actual', '$24.500'], ['Cambio', (p > 24500 ? '+' : p < 24500 ? '−' : '') + numero(Math.round(Math.abs(p / 24500 - 1) * 1000) / 10) + ' %'], ['Mínimo', '$17.150']]);
        $('#pre-tabla').innerHTML = tabla(['', 'llega', 'se guarda'], [ ['nombre', '"&nbsp; Arroz 5 kg &nbsp;"', '?'], ['precio', '$' + numero(p), '?']], { extra: 'grande' });
        $('#pre-texto').innerHTML = 'La fila está en la puerta. Guárdala para saber si pasa.';
        $('#pre-texto').classList.remove('alerta');
    };
    const guardarPrecio = b => {
        const p = +$('#precio').value, pasa = p >= 17150;
        mostrar('#pre-tabla', tabla(['', 'llega', 'se guarda'], [ ['nombre', '"&nbsp; Arroz 5 kg &nbsp;"', pasa ? '"Arroz 5 kg"' : 'nada'], ['precio', '$' + numero(p), pasa ? '$' + numero(p) : 'nada']], { extra: 'grande', clase: () => pasa ? 'queda' : 'fuera' }));
        mostrar('#pre-texto', pasa
            ? `<b>Pasa.</b> TRIM quitó los espacios sobrantes antes de guardar. ${PROBADO.has('no') ? '' : 'Ahora prueba un precio menor que $17.150.'}`
            : `<b>Rechazado.</b> Rebaja no permitida para "Arroz 5 kg": de 24500 a ${p} (máximo 30 %). La tabla no cambió. ${PROBADO.has('si') ? '' : 'Ahora prueba un precio que sí pase.'}`).classList.toggle('alerta', !pasa);
        PROBADO.add(pasa ? 'si' : 'no');
        if (PROBADO.size === 2) descubrir('portero', b);
    };

    /* ---------- Cascada ---------- */
    const CASCADA = ['INSERT en detalle_pedido', 'trg_descontar_stock', 'UPDATE en productos', 'trg_validar_producto'];
    const iniciarCascada = recorrido('cascada', 7, i => {
        // [producto, en qué caja va, estado de esa caja, stock detergente, stock jabón, texto]
        const [prod, hasta, est, det, jab, texto, alerta] = [
            ['', -1, '', 25, 70, 'Hay 25 detergentes y 70 jabones. Empieza con la primera línea del pedido.'],
            ['20 detergentes', 4, '', 5, 70, '<b>Los cuatro pasos salieron bien</b> con una sola instrucción: 25 − 20 = 5. El portero revisó que no quedara negativo.'],
            ['80 jabones', 0, 'viva', 5, 70, 'Segunda línea: 80 jabones. Recuerda que solo hay 70.'],
            ['80 jabones', 1, 'viva', 5, 70, 'El INSERT activó el disparador que descuenta el inventario.'],
            ['80 jabones', 2, 'viva', 5, -10, 'Ese disparador hace un UPDATE en productos: 70 − 80 = −10.'],
            ['80 jabones', 3, 'mala', 5, -10, 'El UPDATE activó <b>otro disparador</b>: «Stock negativo para Jabón en barra x3: −10».', 1],
            ['80 jabones', 5, 'mala', 5, 70, '<b>El error deshizo toda la cadena.</b> El jabón sigue en 70 y la segunda línea no existe. La del detergente se conserva.', 1]][i];
        $('#cas-flujo').innerHTML = `<h3>${prod ? 'Se venden ' + prod : 'Nadie ha vendido todavía'}</h3>` + flujo(CASCADA.map((t, k) => caja(t, hasta === 5 ? (k === 3 ? 'mala' : 'apagada') : k < hasta ? 'lista' : k === hasta ? est : '', hasta === 5 ? (k === 3 ? 'lanzó el error' : 'deshecho') : '')));
        $('#cas-cuentas').innerHTML = datos([ ['Detergente', det], ['Jabón', String(jab).replace('-', '−')]]);
        mostrar('#cas-texto', texto).classList.toggle('alerta', !!alerta);
    });

    /* ---------- Auditoría ---------- */
    const JNUEVA = '{"id_cliente": 8,\n "nombre": "Tienda Nueva Era",\n "ciudad": "Planeta Rica",\n "email": "nuevaera@correo.co"}';
    const jporv = e => `{"id_cliente": 7,\n "nombre": "Tienda El Porvenir",\n "ciudad": "Montería",\n "email": ${e}}`;
    const CAMARA = {
        ins: ["INSERT INTO clientes VALUES (8,\n  'Tienda Nueva Era', 'Planeta Rica',\n  'nuevaera@correo.co');", [1, 'INSERT', 'postgres'], 'NULL', JNUEVA, 'No había nada antes, así que <code>datos_antes</code> queda en NULL.'],
        upd: ["UPDATE clientes\nSET email = 'porvenir@correo.co'\nWHERE id_cliente = 7;", [2, 'UPDATE', 'postgres'], jporv('null'), jporv('"porvenir@correo.co"'), 'Se ven las dos versiones: El Porvenir <b>no tenía correo</b> y ahora sí.'],
        del: ['DELETE FROM clientes\nWHERE id_cliente = 8;', [3, 'DELETE', 'postgres'], JNUEVA, 'NULL', 'El cliente ya no está en la tabla, pero la auditoría <b>conserva todos sus datos</b>.']
    };
    const iniciarCamara = explorar('camara', Object.keys(CAMARA), v => {
        const [sql, f, antes, despues, texto] = CAMARA[v];
        mostrar('#cam-codigo', pre(sql));
        mostrar('#cam-tabla', tabla(['id', 'operacion', 'usuario'], [f], { extra: 'grande' }));
        mostrar('#cam-json', `<p><b>datos_antes</b></p><pre class="codigo chico"><code>${antes}</code></pre><p style="margin-top:8px"><b>datos_despues</b></p><pre class="codigo chico"><code>${despues}</code></pre>`);
        mostrar('#cam-texto', texto);
    });

    /* ---------- Dónde va la regla ---------- */
    const iniciarDonde = decision('donde', [
        ['El stock de un producto nunca puede quedar negativo.', 'res', 'Cabe en un <code>CHECK (stock &gt;= 0)</code>: más rápido y más claro.', 'basta con mirar la fila, sin comparar con nada más.'],
        ['Un precio no puede bajar más del 30 % en un solo cambio.', 'dis', 'Hay que comparar el valor nuevo con el anterior: un <b>BEFORE</b> tiene los dos.', 'necesitas saber cuánto valía antes.'],
        ['Registrar una venta completa cuando el vendedor toca «Vender».', 'pro', 'Son varios pasos y <b>alguien los inicia</b>.', 'es un proceso de varios pasos que una persona decide comenzar.'],
        ['Guardar quién cambió el correo de un cliente, venga de donde venga el cambio.', 'dis', 'Un <b>AFTER</b> lo registra sin depender de que alguien se acuerde.', 'nadie debería tener que llamarlo.'],
        ['Enviar un correo al cliente cuando su pedido sale.', 'app', 'Un servicio externo puede tardar o fallar, y <b>frenaría la venta</b>.', 'la base no debería esperar a un servicio que está por fuera.']
    ]);

    /* =====================================================
       EVALUACIÓN
       ===================================================== */
    const QUIZ = [
        { pregunta: 'Quieres quitar los espacios sobrantes de un nombre antes de que se guarde. ¿Qué momento usas?', opciones: ['AFTER', 'BEFORE', 'INSTEAD OF', 'Cualquiera de los tres'], correcta: 1, bien: 'En un BEFORE todavía puedes cambiar la fila NEW.', mal: 'Si la fila ya se escribió, es tarde para corregirla.', objetivo: 'o1' },
        { pregunta: 'Un disparador se crea AFTER UPDATE OF precio. ¿Cuándo se activa?', opciones: ['Cuando se inserta un producto', 'Cuando un UPDATE cambia solo el stock', 'Cuando un UPDATE incluye la columna precio', 'Cuando alguien consulta el precio'], correcta: 2, bien: 'Limitarlo a una columna evita trabajo inútil.', mal: 'Lee con calma el evento y la columna.', objetivo: 'o1' },
        { pregunta: 'Un UPDATE modifica 4 productos. Un disparador FOR EACH STATEMENT se ejecuta ___ vez o veces (escribe el número).', respuesta: ['1', 'una', 'uno'], bien: 'Una vez por instrucción, sin importar cuántas filas cambien.', mal: 'STATEMENT significa instrucción. ¿Cuántas instrucciones hubo?', objetivo: 'o1' },
        { pregunta: 'En un disparador de DELETE, ¿dónde está la fila que se borra?', opciones: ['En OLD', 'En NEW', 'En las dos', 'En ninguna'], correcta: 0, bien: 'Después de borrar no queda nada, así que NEW no existe.', mal: 'Piensa: ¿es la fila de antes o la de después?', objetivo: 'o2' },
        { pregunta: 'En un BEFORE UPDATE, la función termina con RETURN NULL. ¿Qué pasa con esa fila?', opciones: ['Se guarda con todos los campos en NULL', 'Se guarda normalmente', 'Aparece un error', 'No se modifica, y nadie avisa'], correcta: 3, bien: 'NULL omite la operación en silencio. Para permitirla, devuelve NEW.', mal: 'En un BEFORE, la fila devuelta es la que se guarda. ¿Y si no devuelves ninguna?', objetivo: 'o2' },
        { pregunta: 'La auditoría tiene datos_antes en NULL y datos_despues con una fila. ¿Qué ocurrió?', opciones: ['Un DELETE', 'Un INSERT', 'Un UPDATE', 'Un SELECT'], correcta: 1, bien: 'No había nada antes: la fila se acababa de crear.', mal: '¿En qué operación no existe un «antes»?', objetivo: 'o2' },
        { pregunta: 'La cantidad de una línea debe ser mayor que cero. ¿Cuál es la mejor opción?', opciones: ['Una restricción CHECK', 'Un disparador AFTER', 'Un disparador INSTEAD OF', 'Un procedimiento nocturno que corrija los errores'], correcta: 0, bien: 'Si la regla cabe en una restricción, úsala: es más rápida y más clara.', mal: 'La regla solo mira un valor de la misma fila.', objetivo: 'o3' },
        { pregunta: 'El disparador de A actualiza B, y el de B actualiza A. ¿Cuál es el riesgo?', opciones: ['Que se borren las dos tablas', 'Que el optimizador los ignore', 'Que se llamen uno al otro sin parar hasta dar error', 'Ninguno, es lo recomendado'], correcta: 2, bien: 'Antes de crear un disparador que modifique otra tabla, revisa cuáles tiene esa tabla.', mal: 'Sigue la cadena: A cambia a B, B cambia a A…', objetivo: 'o3' }
    ];

    ova.arrancar({
        animaciones: { portada },
        acciones: { comprobar, responder, ...ACC, portero: guardarPrecio },
        alClic,
        alIniciar: () => {
            [iniciarHistorial, iniciarMomentos, iniciarOldNew, iniciarPortero, iniciarCascada, iniciarCamara, iniciarDonde].forEach(f => f());
            $('#precio').addEventListener('input', iniciarPortero);
        },
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Excelente! Tus datos ya tienen quien los cuide las 24 horas.' } }
    });
})();
