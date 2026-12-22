/* =========================================================
   OVA Transacciones y propiedades ACID
   Bases de Datos II · Unidad 2 · Familia Laboratorio de código
   El motor común (comun/motor.js) se encarga de la navegación, el
   progreso, las insignias y la evaluación. Aquí va lo propio del tema.
   Los datos salen de recursos/bd_distribuidora_sinu_u2.sql.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-bd2-u2-transacciones-y-propiedades-acid-v1',
        xpMax: 190,
        descubrimientos: ['corte', 'estados', 'acid', 'motor', 'wal', 'guardado', 'confirma'],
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
        corte: ['Se va la luz justo antes del COMMIT, después de la resta y la suma. Al volver, ¿cuánto hay en el banco?', ['$17.000.000', '$20.000.000', '$23.000.000'], 1, 'sin COMMIT, la resta y la suma se deshacen: el banco vuelve a como estaba.', '¿la transacción alcanzó a confirmarse?'],
        estados: ['Una instrucción falló y todavía no escribes ROLLBACK. ¿En qué estado está la transacción?', ['Abortada', 'Confirmada', 'Fallida'], 2, 'pasa a abortada después del ROLLBACK, cuando todo se deshizo.', 'mira la segunda historia: ¿qué estado aparece antes de deshacer?'],
        acid: ['Dos personas compran al tiempo la última boleta y solo una debe quedarse con ella. ¿Qué promesa actúa?', ['Aislamiento', 'Durabilidad', 'Atomicidad'], 0, 'cada compra debe trabajar como si estuviera sola, aunque ocurran a la vez.', 'el problema está en que ocurren al mismo tiempo.'],
        motor: ['En MySQL falla una instrucción en medio de un traslado. ¿Qué debe hacer tu programa?', ['COMMIT, para guardar lo que salió bien', 'Nada: MySQL deshace todo', 'ROLLBACK'], 2, 'MySQL deshace solo la instrucción que falló. Lo anterior sigue pendiente hasta que decidas.', 'recuerda de dónde salieron los $9.000.000.'],
        wal: ['La base respondió COMMIT, pero se fue la luz antes de pasar el cambio a los archivos. ¿Se pierde? (fsync está activo)', ['Sí: no llegó a los archivos', 'No: se recupera del WAL', 'Solo si era un INSERT'], 1, 'el cambio ya estaba anotado en el disco. Al encender, la base lo repite.', '¿qué se escribe antes de responder COMMIT?']
    };
    const MISIONES = {
        m1: { fin: '¡Buen testigo! Lo que no está confirmado es privado, y si algo falla no queda nada a medias.' },
        m2: { fin: '¡Dinero seguro! El traslado y su registro viven juntos: quedan los dos o ninguno.' },
        m3: { fin: '¡Regresaste a tiempo! Sabes volver al punto exacto y qué motor guarda sorpresas.' }
    };
    const PASOS = ['BEGIN', 'Banco − 3.000.000', 'Caja + 3.000.000', 'COMMIT'];
    const saldos = (caja_, banco, total) => datos([ ['Caja', '$' + caja_], ['Banco', '$' + banco], ['Total', '$' + total]]);

    /* ---------- El apagón ---------- */
    const CORTE = {
        sin: [ ['apagada', 'lista', 'mala', 'apagada'], ['no se usó', 'guardado', 'se fue la luz', 'no se usó'], ['5 M', '17 M', '22 M'], '<b>Desaparecieron $3.000.000.</b> Salieron del banco y nunca llegaron a la caja.', 1],
        con: [ ['lista', 'lista', 'mala', 'apagada'], ['', 'deshecho al volver', 'se fue la luz', 'no llegó'], ['5 M', '20 M', '25 M'], 'Nunca hubo COMMIT, así que al volver la luz <b>todo está como antes</b>. Solo hay que repetir el traslado.'],
        bien: [ ['lista', 'lista', 'lista', 'lista'], ['', '', '', 'definitivo'], ['8 M', '17 M', '25 M'], 'Los dos cambios quedaron juntos. <b>El total no cambió</b>: eso es lo que la transacción protege.']
    };
    const iniciarCorte = explorar('corte', Object.keys(CORTE), v => {
        const [est, notas, s, texto, alerta] = CORTE[v];
        $('#cor-flujo').innerHTML = flujo(PASOS.map((t, k) => caja(t, est[k], notas[k])));
        gsap.fromTo('#cor-flujo .fase', { y: 10, opacity: .3 }, { y: 0, opacity: 1, stagger: .15, duration: .3 });
        $('#cor-cuentas').innerHTML = saldos(...s);
        mostrar('#cor-texto', texto).classList.toggle('alerta', !!alerta);
    });

    /* ---------- Estados ---------- */
    const TRAS = 'BEGIN;\nUPDATE cuentas …;  -- resta\nUPDATE cuentas …;  -- suma\n';
    const ESTADOS = {
        bien: [ [ ['Activa', 'lista', 'trabajando'], ['Parcialmente confirmada', 'lista', 'terminó la última instrucción'], ['Confirmada', 'lista', 'ya es permanente']], TRAS + 'COMMIT;', 'Al confirmar, los cambios son definitivos y <b>todos los pueden ver</b>.'],
        falla: [ [ ['Activa', 'lista', 'trabajando'], ['Fallida', 'mala', 'un error la detuvo'], ['Abortada', 'apagada', 'todo se deshizo']], TRAS + '-- ERROR: saldo negativo\nROLLBACK;', 'Un error la deja <b>fallida</b>. Con ROLLBACK queda abortada: la base vuelve a como estaba en el BEGIN.', 1],
        final: [ [ ['Activa', 'lista', 'trabajando'], ['Parcialmente confirmada', 'lista', 'casi lista'], ['Fallida', 'mala', 'no se pudo guardar'], ['Abortada', 'apagada', 'todo se deshizo']], TRAS + 'COMMIT;  -- el disco falla', 'Aún puede fallar en el último momento. Por eso <b>solo cuenta como hecha</b> cuando la base responde COMMIT.', 1]
    };
    const iniciarEstados = explorar('estados', Object.keys(ESTADOS), v => {
        const [c, sql, texto, alerta] = ESTADOS[v];
        $('#est-flujo').innerHTML = flujo(c.map(x => caja(...x)));
        gsap.fromTo('#est-flujo .fase', { y: 10, opacity: .3 }, { y: 0, opacity: 1, stagger: .2, duration: .3 });
        mostrar('#est-codigo', pre(sql)); mostrar('#est-texto', texto).classList.toggle('alerta', !!alerta);
    });

    /* ---------- ACID ---------- */
    const ACID = {
        A: ['Todo o nada.', 'Un pedido no puede quedar sin sus productos. Si la segunda línea falla, se van también la primera y el encabezado.', 'INSERT pedido 111   → bien\nINSERT línea 1      → bien\nINSERT línea 2      → <span class="error">ERROR</span>\nCOMMIT              → ROLLBACK\n\npedidos: 10   líneas: 22'],
        C: ['De un estado válido a otro estado válido.', 'Las reglas se cumplen antes y después: claves, CHECK y disparadores. Escribir bien la operación es <b>tu</b> parte.', 'CHECK (saldo >= 0)\n\nsaldo = 8000000 - 9000000\n' + error('violates check constraint')],
        I: ['Cada quien trabaja como si estuviera solo.', 'Camila y Jorge venden al tiempo la última unidad. El aislamiento debe evitar que <b>los dos</b> la vendan.', 'Camila: cambio sin confirmar\n        → Jorge no lo ve\n\nCamila: COMMIT\n        → Jorge ya lo ve'],
        D: ['Lo confirmado no se pierde.', 'Si la base respondió COMMIT, el cambio sobrevive a un apagón, a un reinicio y a una caída del servidor.', 'COMMIT\n\n-- se va la luz\n-- vuelve la luz\n\nSELECT saldo …   → <span class="bien">el cambio sigue ahí</span>']
    };
    const iniciarAcid = explorar('acid', Object.keys(ACID), v => {
        mostrar('#aci-texto', `<p class="promesa">${ACID[v][0]}</p><p>${ACID[v][1]}</p>`); mostrar('#aci-consola', ACID[v][2]);
    });

    /* ---------- Error en dos motores ---------- */
    const MOTOR = {
        pg: ['BEGIN\nBanco + 9000000   → UPDATE 1\nCaja  - 9000000\n' + error('violates check constraint') + '\nSELECT * FROM cuentas\n' + error('current transaction is aborted') + '\nROLLBACK          → <span class="bien">ROLLBACK</span>', ['8 M', '17 M', '25 M'], 'PostgreSQL <b>bloquea todo</b> hasta que termines con ROLLBACK. Ni un SELECT te deja hacer. Así no sigues trabajando con datos a medias.'],
        my: ['START TRANSACTION\nBanco + 9000000   → 1 fila\nCaja  - 9000000\n' + error('Check constraint is violated') + '\nCOMMIT            → confirma la suma', ['8 M', '26 M', '34 M'], '<b>Aparecieron $9.000.000 de la nada.</b> MySQL deshizo solo la resta, dejó abierta la transacción y el COMMIT guardó la suma.', 1],
        myr: ['START TRANSACTION\nBanco + 9000000   → 1 fila\nCaja  - 9000000\n' + error('Check constraint is violated') + '\nROLLBACK          → <span class="bien">deshace la suma</span>', ['8 M', '17 M', '25 M'], 'En MySQL, <b>tu programa</b> debe hacer ROLLBACK ante cualquier error. Nunca ignores el mensaje.']
    };
    const iniciarMotor = explorar('motor', Object.keys(MOTOR), v => {
        mostrar('#mot-consola', MOTOR[v][0]); $('#mot-cuentas').innerHTML = saldos(...MOTOR[v][1]);
        mostrar('#mot-texto', MOTOR[v][2]).classList.toggle('alerta', !!MOTOR[v][3]);
    });

    /* ---------- WAL ---------- */
    const WAL = {
        antes: [ ['lista', 'mala', 'apagada', 'apagada'], ['', 'se fue la luz', 'nunca respondió', ''], ['Ninguno', 'Coherentes'], 'Como no alcanzaste a confirmar, al encender <b>se descarta lo que estaba a medias</b>.'],
        despues: [ ['lista', 'lista', 'lista', 'mala'], ['', 'en el disco', 'respondió', 'se fue la luz'], ['Todos', 'Coherentes'], 'Al encender, la base <b>lee el cuaderno</b> y repite los cambios confirmados que faltaban en los archivos.'],
        fsync: [ ['lista', 'mala', 'lista', 'mala'], ['', 'no se aseguró en disco', 'respondió', 'se fue la luz'], ['Puede perderse', 'En riesgo'], 'Es más rápido, pero responde COMMIT sin estar segura. Un apagón <b>puede dañar toda la base</b>. Nunca lo uses con datos reales.', 1]
    };
    const iniciarWal = explorar('wal', Object.keys(WAL), v => {
        const [est, n, c, texto, alerta] = WAL[v];
        $('#wal-flujo').innerHTML = flujo(['1. Cambio en memoria', '2. Anotar en el WAL', '3. Responder COMMIT', '4. Pasar a los archivos'].map((t, k) => caja(t, est[k], n[k])));
        gsap.fromTo('#wal-flujo .fase', { y: 10, opacity: .3 }, { y: 0, opacity: 1, stagger: .15, duration: .3 });
        $('#wal-cuentas').innerHTML = datos([ ['Cambios a salvo', c[0]], ['Datos', c[1]]]);
        mostrar('#wal-texto', texto).classList.toggle('alerta', !!alerta);
    });

    /* ---------- SAVEPOINT ---------- */
    const L1 = ['Gaseosa 1.5 L', 24, 5200], L3 = ['Panela', 10, 8400];
    const GUARDADO = [
        [ [], 'Sin iniciar', '—', [], 'Vas a cargar un pedido línea por línea. Una trae un código equivocado.'],
        [ [0, 1], 'Activa', '—', [], 'Nace el pedido <b>112</b>. El 111 se gastó en un intento que se deshizo: esos números no vuelven.'],
        [ [2, 3], 'Activa', '—', [L1], 'La primera línea entra bien.'],
        [ [4], 'Activa', 'antes_linea_2', [L1], 'Marcas el punto. Lo anterior queda protegido.'],
        [ [5, 6], 'Fallida', 'antes_linea_2', [L1], 'El producto 99 no existe. La transacción queda bloqueada.', 1],
        [ [7], 'Activa', 'antes_linea_2', [L1], 'Regresas al punto: <b>la línea 1 sigue ahí</b> y la transacción revive.'],
        [ [8, 9], 'Activa', 'antes_linea_2', [L1, L3], 'Continúas con la siguiente línea como si nada.'],
        [ [10], 'Confirmada', '—', [L1, L3], '<b>El pedido quedó con sus dos líneas buenas</b>, sin repetir todo desde el comienzo.']
    ];
    const iniciarGuardado = recorrido('guardado', GUARDADO.length, i => {
        const [ls, estado, punto, f, texto, alerta] = GUARDADO[i];
        $$('#sav-codigo .linea').forEach(l => l.classList.toggle('activa', ls.includes(+l.dataset.l)));
        $('#sav-cuentas').innerHTML = datos([ ['Transacción', estado], ['Líneas', f.length]]);
        $('#sav-tabla').innerHTML = f.length ? tabla(['producto', 'cantidad', 'precio'], f, { extra: 'grande' }) : '';
        mostrar('#sav-texto', texto + (punto !== '—' && i === 3 ? ' Se llama <code>antes_linea_2</code>.' : '')).classList.toggle('alerta', !!alerta);
    });

    /* ---------- Quién confirma ---------- */
    const iniciarConfirma = decision('confirma', [
        ['Escribes un solo UPDATE en la consola, sin BEGIN.', 'auto', 'Es el <b>autocommit</b>: si termina bien, se confirma al instante.', 'nadie abrió una transacción a mano.'],
        ['La aplicación hace BEGIN y llama a una función que calcula totales.', 'abre', 'Una función <b>siempre</b> trabaja dentro de la transacción de quien la llama.', 'las funciones no pueden hacer COMMIT.'],
        ['Llamas, sin BEGIN, a un procedimiento que cierra cientos de pedidos y hace COMMIT después de cada uno.', 'sp', 'Así, si falla el último, <b>no se pierden los anteriores</b>.', '¿quién tiene escrito el COMMIT?'],
        ['Haces BEGIN y luego llamas a ese mismo procedimiento, que intenta su propio COMMIT.', 'nadie', '«invalid transaction termination». <b>Hay dos jefes</b>: decide si manda la aplicación o el procedimiento.', 'el procedimiento quiere cerrar algo que no abrió.'],
        ['La app pregunta «¿confirma la compra?» con la transacción abierta, y el cliente se va a almorzar.', 'abre', 'Le toca a la app, pero está <b>mal diseñada</b>: mientras tanto, bloquea a los demás. Primero pregunta y después abre.', '¿quién abrió la transacción?']
    ]);

    /* =====================================================
       EVALUACIÓN
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Qué es una transacción?', opciones: ['Un grupo de operaciones que se cumple completo o no se cumple', 'Una copia de seguridad diaria', 'Una tabla donde se guarda dinero', 'Una consulta que tarda mucho'], correcta: 0, bien: 'Para el negocio es una sola acción, aunque tenga varios pasos.', mal: 'Piensa en el traslado: ¿qué tienen en común la resta y la suma?', objetivo: 'o1' },
        { pregunta: 'Un pedido tiene dos líneas y la segunda falla. No queda ni el pedido ni la primera línea. ¿Qué propiedad actuó?', opciones: ['Durabilidad', 'Aislamiento', 'Atomicidad', 'Velocidad'], correcta: 2, bien: 'Todo o nada.', mal: 'Es la promesa de «todo o nada».', objetivo: 'o1' },
        { pregunta: 'La base respondió COMMIT y un segundo después se fue la luz. ¿Qué pasa con los cambios?', opciones: ['Se pierden', 'Quedan a medias', 'Hay que volver a escribirlos', 'Siguen ahí: estaban anotados en el WAL'], correcta: 3, bien: 'Eso es la durabilidad.', mal: 'COMMIT solo responde cuando el registro está en el disco.', objetivo: 'o1' },
        { pregunta: 'En PostgreSQL falla una instrucción dentro de un BEGIN. ¿Qué puedes hacer después?', opciones: ['Seguir con las demás instrucciones', 'Terminar con ROLLBACK o volver a un SAVEPOINT', 'Confirmar lo que salió bien', 'Solo consultar datos'], correcta: 1, bien: 'La transacción queda fallida y no acepta nada más.', mal: 'Recuerda el mensaje «current transaction is aborted».', objetivo: 'o2' },
        { pregunta: 'En MySQL falla la resta de un traslado y el programa ignora el error y hace COMMIT. ¿Qué ocurre?', opciones: ['MySQL deshace todo', 'MySQL repite la resta', 'Se guarda la suma sin la resta', 'La tabla queda bloqueada para siempre'], correcta: 2, bien: 'MySQL deshace solo la instrucción que falló. Haz ROLLBACK explícito.', mal: 'En MySQL la transacción sigue abierta después del error.', objetivo: 'o2' },
        { pregunta: 'Para volver al punto sin perder lo anterior: ROLLBACK ___ SAVEPOINT antes_linea_2;', respuesta: ['TO'], bien: 'ROLLBACK solo vuelve al BEGIN; con TO SAVEPOINT vuelve al punto.', mal: 'Es la palabra inglesa para «hasta».', objetivo: 'o2' },
        { pregunta: '¿Cuál es una buena práctica?', opciones: ['Dejar la transacción abierta mientras el usuario decide', 'Usar una sola transacción para todo el día', 'Ignorar los errores pequeños', 'Agrupar en cada transacción una sola acción del negocio'], correcta: 3, bien: 'Cortas y completas: un pedido, una transacción.', mal: 'Una transacción larga retiene bloqueos y hace esperar a otros.', objetivo: 'o3' },
        { pregunta: 'Tu aplicación en Python ya abre y confirma la transacción. ¿Qué haces con el procedimiento que llama?', opciones: ['Lo dejo sin COMMIT: ya hay un responsable', 'Le agrego COMMIT por seguridad', 'Le agrego dos COMMIT', 'Le agrego un BEGIN adentro'], correcta: 0, bien: 'Un solo lugar controla la transacción.', mal: 'Si los dos confirman, PostgreSQL responde con un error.', objetivo: 'o3' }
    ];

    ova.arrancar({
        animaciones: { portada },
        acciones: { comprobar, responder, ...ACC },
        alClic,
        alIniciar: () => [iniciarCorte, iniciarEstados, iniciarAcid, iniciarMotor, iniciarWal, iniciarGuardado, iniciarConfirma].forEach(f => f()),
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Excelente! Contigo la plata no se pierde por el camino.' } }
    });
})();
