/* =========================================================
   OVA Control de concurrencia, niveles de aislamiento y bloqueos
   Bases de Datos II · Unidad 2 · Familia Laboratorio de código
   El motor común (comun/motor.js) se encarga de la navegación, el
   progreso, las insignias y la evaluación. Aquí va lo propio del tema.
   Los datos salen de recursos/bd_distribuidora_sinu_u2.sql.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-bd2-u2-concurrencia-aislamiento-y-bloqueos-v1',
        xpMax: 190,
        descubrimientos: ['perdida', 'arreglo', 'foto', 'reserva', 'mapa', 'nudo', 'fila'],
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
        arreglo: ['Antes de vender debes revisar si alcanza el stock. ¿Cómo lo haces sin que otro venda lo mismo?', ['Leer, decidir y guardar, sin bloquear', 'Leer con FOR UPDATE, decidir y guardar', 'Guardar primero y leer después'], 1, 'la fila queda reservada desde que la lees hasta el COMMIT, así que tu decisión usa un dato vigente.', 'entre leer y guardar, nadie más debe cambiar la fila.'],
        foto: ['Un reporte lee el mismo precio dos veces y los dos valores deben coincidir. ¿Qué nivel eliges?', ['REPEATABLE READ', 'READ COMMITTED', 'Cualquiera de los dos'], 0, 'usa una sola foto para toda la transacción.', '¿en cuál nivel cada instrucción toma una foto nueva?'],
        reserva: ['Tu retiro termina con el error 40001. ¿Qué debe hacer el programa?', ['Repetir solo el último UPDATE', 'Dar el retiro por hecho', 'Repetir toda la transacción'], 2, 'los datos que leyó ya no sirven: vuelve a leer y decide otra vez.', 'la base canceló todo lo que habías hecho.'],
        mapa: ['Regla: máximo 3 empleados por turno. Dos jefes agregan a alguien al mismo tiempo. ¿Qué nivel la protege?', ['READ COMMITTED', 'SERIALIZABLE', 'REPEATABLE READ'], 1, 'la regla depende de varias filas, y solo este nivel evita el sesgo de escritura.', 'es el mismo caso de la reserva rota. Mira la columna Sesgo.'],
        fila: ['Tres auxiliares toman pedidos pendientes a la vez. Nadie debe esperar ni repetir pedido. ¿Qué usas?', ['FOR UPDATE', 'FOR UPDATE NOWAIT', 'FOR UPDATE SKIP LOCKED'], 2, 'cada quien se salta los pedidos ocupados y toma el siguiente libre.', 'uno espera, otro da error y otro sigue de largo. ¿Cuál necesitas?']
    };
    const MISIONES = {
        m1: { fin: '¡Inventario a salvo! Y cuando algo se quede pegado, ya sabes a quién buscar.' },
        m2: { fin: '¡Laboratorio completo! Solo SERIALIZABLE descubre el sesgo, y por eso hay que estar listo para reintentar.' },
        m3: { fin: '¡Nudos desatados! Mismo orden, transacciones cortas y reintentos: esa es la receta.' }
    };
    const VEND = ['Sesión 1 · Camila', 'Sesión 2 · Jorge'];

    /* ---------- Actualización perdida ---------- */
    const PERDIDA = [
        [1, 'SELECT stock …', '→ 40'], [2, 'SELECT stock …', '→ 40'],
        [1, 'UPDATE … SET stock = 35; COMMIT;', '40 − 5'], [2, 'UPDATE … SET stock = 30; COMMIT;', '40 − 10', 'falla'],
        [1, 'SELECT stock …', '→ 30']
    ];
    const iniciarPerdida = recorrido('perdida', 6, i => {
        $('#per-ses').innerHTML = sesiones(VEND, PERDIDA, i);
        $('#per-cuentas').innerHTML = datos([ ['Stock guardado', [40, 40, 40, 35, 30, 30][i]], ['Debería quedar', [40, 40, 40, 35, 25, 25][i]]]);
        mostrar('#per-texto', [
            'La aplicación lee el stock, hace la resta en su código y guarda el resultado.',
            'Camila ve 40.', 'Jorge también ve 40. Los dos tienen <b>el mismo número en la mano</b>.',
            'Camila guarda 35. Hasta aquí, todo bien.',
            'Jorge guarda 30, calculado con un dato <b>que ya era viejo</b>.',
            '<b>Se vendieron 15 y solo bajaron 10.</b> La venta de Camila desapareció sin ningún error. Se llama actualización perdida.'][i]).classList.toggle('alerta', i > 3);
    });

    /* ---------- Dos arreglos ---------- */
    const ARREGLO = {
        rel: [ [ [1, 'UPDATE … SET stock = stock - 5;', '→ 35'], [2, 'UPDATE … SET stock = stock - 10;', 'espera a Camila…', 'espera'], [1, 'COMMIT;', ''], [2, 'COMMIT;', '35 − 10 = 25']],
            'No envías el resultado: envías <b>la operación</b>. Jorge espera un instante y resta sobre el valor nuevo. Es la forma más simple: úsala siempre que puedas.'],
        upd: [ [ [1, 'BEGIN; SELECT stock … FOR UPDATE;', '→ 40'], [2, 'BEGIN; SELECT stock … FOR UPDATE;', 'espera a Camila…', 'espera'], [1, 'UPDATE … SET stock = 35; COMMIT;', ''], [2, '-- ahora sí recibe el dato', '→ 35'], [2, 'UPDATE … SET stock = 25; COMMIT;', '35 − 10']],
            'Sirve cuando debes <b>leer, decidir y después escribir</b>: por ejemplo, revisar si alcanza el stock. La fila queda reservada hasta el COMMIT.']
    };
    const iniciarArreglo = explorar('arreglo', ['rel', 'upd'], v => {
        mostrar('#arr-ses', sesiones(VEND, ARREGLO[v][0]));
        $('#arr-cuentas').innerHTML = datos([ ['Stock final', 25], ['Debería quedar', 25]]);
        mostrar('#arr-texto', ARREGLO[v][1]);
    });

    /* ---------- MVCC ---------- */
    const REP = ['Sesión 1 · reporte', 'Sesión 2 · gerencia'];
    const LEE = 'SELECT precio …', SUBE = 'UPDATE … SET precio = 26000; COMMIT;';
    const FOTO = {
        rc: [ [ [1, 'BEGIN; ' + LEE, '→ 24.500'], [2, SUBE, ''], [1, LEE, '→ 26.000', 'falla']], ['lista', 'viva'], ['primera lectura', 'segunda lectura'],
            'Es el nivel normal de PostgreSQL: <b>cada instrucción toma una foto nueva</b>. La misma consulta dio dos respuestas: es una lectura no repetible.', 1],
        rr: [ [ [1, 'BEGIN … REPEATABLE READ; ' + LEE, '→ 24.500'], [2, SUBE, 'no tuvo que esperar'], [1, LEE, '→ 24.500']], ['viva', ''], ['las dos lecturas', 'la verán los demás'],
            '<b>Una sola foto para toda la transacción.</b> Ideal para reportes. Nadie esperó: quien lee no bloquea a quien escribe.'],
        esc: [ [ [1, 'BEGIN … REPEATABLE READ; ' + LEE, '→ 24.500'], [2, SUBE, ''], [1, 'UPDATE … SET precio = precio + 100;', 'ERROR 40001', 'falla']], ['mala', 'lista'], ['dato viejo', 'dato actual'],
            'Quiso cambiar un dato que otro ya había cambiado. La base <b>lo cancela</b> antes que trabajar con una foto vieja. Hay que empezar de nuevo.', 1]
    };
    const iniciarFoto = explorar('foto', Object.keys(FOTO), v => {
        const [f, est, n, texto, alerta] = FOTO[v];
        mostrar('#fot-ses', sesiones(REP, f));
        $('#fot-flujo').innerHTML = flujo([caja('$24.500', est[0], n[0]), caja('$26.000', est[1], n[1])]);
        mostrar('#fot-texto', texto).classList.toggle('alerta', !!alerta);
    });

    /* ---------- Sesgo de escritura ---------- */
    const RET = ['Sesión 1 · retiro de caja', 'Sesión 2 · retiro del banco'];
    const SUMA = [ [1, 'SELECT SUM(saldo) …', '25 − 4 = 21: se puede'], [2, 'SELECT SUM(saldo) …', '25 − 4 = 21: se puede'], [1, 'UPDATE … caja − 4 millones', ''], [2, 'UPDATE … banco − 4 millones', '']];
    const RESERVA = {
        rr: [ [...SUMA, [1, 'COMMIT;', 'éxito'], [2, 'COMMIT;', 'éxito', 'falla']], '17 M', 'Cada retiro cumplía la regla <b>por separado</b>. Como tocaron filas distintas, nadie vio al otro. Se llama sesgo de escritura.', 1],
        ser: [ [...SUMA, [1, 'COMMIT;', 'éxito'], [2, 'COMMIT;', 'ERROR 40001', 'falla']], '21 M', 'SERIALIZABLE da el mismo resultado que si hubieran pasado <b>uno después del otro</b>. Detectó el choque y canceló al segundo.'],
        re: [ [ [2, 'COMMIT;', 'ERROR 40001', 'falla'], [2, '-- intento 2, desde el comienzo', ''], [2, 'SELECT SUM(saldo) …', '21 − 4 = 17: no se puede'], [2, 'ROLLBACK;', 'retiro rechazado']], '21 M', 'El error 40001 no es un daño: quiere decir «inténtalo otra vez». Se repite <b>toda</b> la transacción, con datos frescos.']
    };
    const iniciarReserva = explorar('reserva', Object.keys(RESERVA), v => {
        const [f, total, texto, alerta] = RESERVA[v];
        mostrar('#res-ses', sesiones(RET, f));
        $('#res-cuentas').innerHTML = datos([ ['Reserva final', '$' + total], ['¿Cumple 18 M?', alerta ? 'No ✕' : 'Sí ✓']]);
        mostrar('#res-texto', texto).classList.toggle('alerta', !!alerta);
    });

    /* ---------- Mapa de niveles ---------- */
    const NIVELES = [ ['READ UNCOMMITTED', 0, 1, 1, 1], ['READ COMMITTED', 0, 1, 1, 1], ['REPEATABLE READ', 0, 0, 0, 1], ['SERIALIZABLE', 0, 0, 0, 0]];
    const MAPA = [
        'PostgreSQL lo acepta, pero lo trata <b>igual que READ COMMITTED</b>: nunca te deja ver datos sin confirmar.',
        'Es el nivel por defecto. Basta para operaciones cortas, si usas <code>stock = stock - 5</code> o FOR UPDATE.',
        'Para <b>reportes</b> que leen varias tablas y deben cuadrar. Solo se le escapa el sesgo de escritura.',
        'Para reglas que dependen de <b>varias filas</b>: cupos, turnos, reservas. Tu programa debe saber reintentar.'];
    const iniciarMapa = explorar('mapa', ['0', '1', '2', '3'], v => {
        $('#map-tabla').innerHTML = `<div class="caja-tabla" tabindex="0" role="region" aria-label="Mapa de niveles"><table class="sql grande mapa"><thead><tr><th>Nivel</th><th>Lectura sucia</th><th>No repetible</th><th>Fantasma</th><th>Sesgo</th></tr></thead><tbody>${NIVELES.map(([n, ...c], k) =>
            `<tr class="${k === +v ? 'queda' : ''}"><td><b>${n}</b></td>${c.map(x => `<td class="${x ? 'si' : 'no'}">${x ? '✕ Posible' : '✓ Evitada'}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
        mostrar('#map-texto', MAPA[v]);
    });

    /* ---------- Interbloqueo ---------- */
    const NUDO = [ [1, 'UPDATE … cuenta 1', 'tiene la cuenta 1'], [2, 'UPDATE … cuenta 2', 'tiene la cuenta 2'], [1, 'UPDATE … cuenta 2', 'espera a la sesión 2…', 'espera'], [2, 'UPDATE … cuenta 1', 'espera a la sesión 1…', 'espera'], [1, '-- un segundo después', 'ERROR 40P01: deadlock', 'falla'], [2, 'COMMIT;', 'pudo terminar']];
    const ORDEN = [ [1, 'UPDATE … cuenta 1', 'tiene la cuenta 1'], [2, 'UPDATE … cuenta 1', 'espera su turno…', 'espera'], [1, 'UPDATE … cuenta 2; COMMIT;', 'terminó'], [2, 'UPDATE … cuenta 2; COMMIT;', 'terminó']];
    const TRAS = ['Sesión 1 · caja → banco', 'Sesión 2 · banco → caja'];
    const iniciarNudo = recorrido('nudo', 7, i => {
        $('#nud-ses').innerHTML = i < 6 ? sesiones(TRAS, NUDO, [0, 1, 2, 3, 4, 6][i]) : sesiones(TRAS, ORDEN);
        $('#nud-flujo').innerHTML = flujo([
            caja('Sesión 1', ['', 'lista', 'lista', 'viva', 'viva', 'mala', 'lista'][i], ['', 'trabaja', 'trabaja', 'espera a la 2', 'espera a la 2', 'cancelada', 'terminó'][i]),
            caja('Sesión 2', ['', '', 'lista', 'lista', 'viva', 'lista', 'lista'][i], ['', '', 'trabaja', 'trabaja', 'espera a la 1', 'terminó', 'terminó'][i])]);
        mostrar('#nud-texto', [
            'Una persona pasa plata de la caja al banco. Otra, del banco a la caja.',
            'La primera toma la cuenta 1.', 'La segunda toma la cuenta 2. Todavía no hay problema.',
            'La primera necesita la cuenta 2, que está ocupada. Espera.',
            '<b>Se cerró el nudo.</b> Cada una espera algo que tiene la otra.',
            'PostgreSQL detecta el ciclo y <b>cancela a una</b> para que la otra termine. La cancelada debe reintentar.',
            '<b>La solución:</b> tomar siempre primero la cuenta de menor número, sin importar el sentido. Una espera, pero nadie se enreda.'][i]).classList.toggle('alerta', i === 4 || i === 5);
    });

    /* ---------- NOWAIT y SKIP LOCKED ---------- */
    const BUSCA = "SELECT id_pedido FROM pedidos\nWHERE estado = 'Pendiente'\nORDER BY id_pedido\nLIMIT 1\n";
    const FILA = {
        esp: ['FOR UPDATE;', 'esperando a que Camila termine…', ['viva', ''], ['Jorge espera este', 'libre'], 'Se queda quieto hasta que Camila confirme. Si ella se fue a almorzar, <b>Jorge espera el almuerzo</b>. Con <code>lock_timeout</code> puedes ponerle un límite.', 1],
        now: ['FOR UPDATE NOWAIT;', error('could not obtain lock on row\n        in relation "pedidos"'), ['mala', ''], ['ocupado', 'libre'], 'Responde <b>de inmediato</b> con un error. La pantalla puede decir: «otra persona está editando este pedido».'],
        skip: ['FOR UPDATE SKIP LOCKED;', ' id_pedido\n-----------\n       110\n(1 row)', ['apagada', 'lista'], ['lo tiene Camila', 'lo toma Jorge'], 'Se salta el ocupado y toma <b>el siguiente libre</b>. Así varios auxiliares despachan sin repetir pedidos.']
    };
    const iniciarFila = explorar('fila', Object.keys(FILA), v => {
        const [sql, sale, est, n, texto, alerta] = FILA[v];
        mostrar('#fil-codigo', pre(BUSCA + sql)); mostrar('#fil-consola', sale);
        $('#fil-flujo').innerHTML = flujo([caja('Pedido 108', est[0], n[0]), caja('Pedido 110', est[1], n[1])]);
        mostrar('#fil-texto', texto).classList.toggle('alerta', !!alerta);
    });

    /* =====================================================
       EVALUACIÓN
       ===================================================== */
    const QUIZ = [
        { pregunta: 'Dos cajeros leen «10 boletas». Uno guarda 8 y el otro guarda 7, aunque se vendieron 5. ¿Qué ocurrió?', opciones: ['Una lectura sucia', 'Un interbloqueo', 'Una actualización perdida', 'Un fantasma'], correcta: 2, bien: 'El segundo escribió encima con un dato viejo. Debían quedar 5.', mal: 'Una de las dos ventas desapareció del inventario.', objetivo: 'o1' },
        { pregunta: 'En la misma transacción lees un precio dos veces y cambia. ¿Cómo se llama?', opciones: ['Lectura no repetible', 'Lectura sucia', 'Sesgo de escritura', 'Interbloqueo'], correcta: 0, bien: 'Otra transacción lo cambió y confirmó en medio.', mal: 'Al repetir la lectura, el resultado no se repitió.', objetivo: 'o1' },
        { pregunta: 'Dos médicos piden salir a la vez. Cada uno ve que queda el otro de turno. Al final no queda nadie. ¿Qué anomalía es?', opciones: ['Lectura sucia', 'Fantasma', 'Actualización perdida', 'Sesgo de escritura'], correcta: 3, bien: 'Cada decisión era válida por separado, pero juntas rompen la regla.', mal: 'Se parece a la reserva rota: cada uno cambió una fila distinta.', objetivo: 'o1' },
        { pregunta: 'Un reporte lee cinco tablas y todo debe cuadrar, aunque otros sigan vendiendo. ¿Qué nivel eliges?', opciones: ['READ UNCOMMITTED', 'REPEATABLE READ', 'READ COMMITTED', 'Ninguno: hay que cerrar la tienda'], correcta: 1, bien: 'Usa una sola foto de principio a fin.', mal: 'Necesitas la misma foto durante toda la transacción.', objetivo: 'o2' },
        { pregunta: 'Para leer el stock y reservar la fila: SELECT stock FROM productos WHERE id_producto = 1 FOR ___;', respuesta: ['UPDATE'], bien: 'Nadie más puede modificarla ni bloquearla hasta tu COMMIT.', mal: 'Es la instrucción que harás después de leer.', objetivo: 'o2' },
        { pregunta: 'En PostgreSQL, alguien genera un reporte largo de productos. ¿Los vendedores pueden seguir actualizando el stock?', opciones: ['Sí: leer no bloquea a quien escribe', 'No, hasta que termine el reporte', 'Solo si el reporte es corto', 'Solo en MySQL'], correcta: 0, bien: 'MVCC guarda versiones: el reporte ve su foto y los demás siguen trabajando.', mal: 'Recuerda la foto de cada transacción.', objetivo: 'o2' },
        { pregunta: 'Dos programas se bloquean porque uno toma A y luego B, y el otro toma B y luego A. ¿Qué cambias?', opciones: ['Les das más memoria', 'Alargas las transacciones', 'Haces que los dos tomen primero A y luego B', 'Quitas los bloqueos'], correcta: 2, bien: 'Con el mismo orden, el ciclo no se puede formar.', mal: 'El problema está en el orden en que piden las cosas.', objetivo: 'o3' },
        { pregunta: 'Tu aplicación recibe el error 40001. ¿Qué debe hacer?', opciones: ['Repetir solo la última instrucción', 'Repetir la transacción completa', 'Borrar la tabla y crearla de nuevo', 'Ignorarlo y hacer COMMIT'], correcta: 1, bien: 'Es un choque temporal. Se vuelve a leer todo y se decide otra vez.', mal: 'Los datos que habías leído ya no sirven.', objetivo: 'o3' }
    ];

    ova.arrancar({
        animaciones: { portada },
        acciones: { comprobar, responder, ...ACC },
        alClic,
        alIniciar: () => [iniciarPerdida, iniciarArreglo, iniciarFoto, iniciarReserva, iniciarMapa, iniciarNudo, iniciarFila].forEach(f => f()),
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Excelente! Ya puedes atender a toda la fila sin perder una venta.' } }
    });
})();
