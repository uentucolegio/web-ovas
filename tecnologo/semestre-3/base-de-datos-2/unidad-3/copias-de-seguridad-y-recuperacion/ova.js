/* =========================================================
   OVA Copias de seguridad y recuperación
   Bases de Datos II · Unidad 3 · Familia Laboratorio de código
   El motor común (comun/motor.js) se encarga de la navegación, el
   progreso, las insignias y la evaluación. Aquí va lo propio del tema.
   Los datos salen de recursos/bd_distribuidora_sinu_u3.sql.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-bd2-u3-copias-de-seguridad-y-recuperacion-v1',
        xpMax: 190,
        descubrimientos: ['perder', 'copias', 'regla', 'logfis', 'incompleta', 'segundo', 'solo'],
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
        perder: ['Un negocio acepta perder máximo 20 minutos de ventas. ¿Qué frecuencia eliges?', ['Cada noche', 'Cada hora', 'Cada 15 minutos'], 2, 'en el peor caso pierdes 15 minutos, menos que su RPO de 20.', 'compara el peor caso de cada opción con los 20 minutos.'],
        copias: ['Usas copias incrementales y la del martes se dañó. ¿Puedes volver a como estaba todo el jueves?', ['No: la cadena se rompe el martes', 'Sí: basta la del jueves', 'Sí: basta la del domingo'], 0, 'cada incremental solo tiene lo que cambió desde la anterior. Sin la del martes, llegas hasta el lunes.', 'mira cuántas piezas necesita la estrategia incremental para el jueves.'],
        regla: ['Tienes la base, una copia en el NAS y otra en un disco externo, todo en la misma oficina. ¿Qué te falta?', ['Una cuarta copia en el NAS', 'Una copia fuera del sitio', 'Nada: ya son tres'], 1, 'un robo o un incendio se llevaría las tres. Una debe estar en otro lugar.', '¿qué pasaría si roban la oficina?'],
        incompleta: ['Recuperaste una tabla con pg_restore -t y volvieron todas las filas. ¿Qué revisas antes de terminar?', ['Que el archivo pese lo mismo', 'Que el servidor encienda', 'Que estén sus claves y restricciones'], 2, 'con -t vuelven la tabla y los datos, pero no las restricciones.', 'mira qué piezas faltaron en la primera pestaña.'],
        segundo: ['La última venta buena fue a las 3:40:02 y el error, a las 3:40:10. ¿Hasta qué hora recuperas?', ['3:40:01', '3:40:08', '3:40:11'], 1, 'queda después de la venta y antes del error.', 'debe incluir la venta, pero no el error.'],
        solo: ['La copia de anoche falló. ¿Por qué el programa no borra las copias viejas?', ['Porque pueden ser las únicas que sirven', 'Porque el disco está lleno', 'Porque cumplieron 7 días'], 0, 'primero hay que tener una copia nueva y buena. Solo entonces se limpian las viejas.', 'si las borra y la nueva falló, ¿qué te queda?']
    };
    const MISIONES = {
        m1: { fin: '¡Desastres controlados! Recuperaste justo lo perdido, sin dañar lo que estaba bien.' },
        m2: { partes: 2, fin: '¡Volviste a tiempo! El pedido se salvó y el error nunca ocurrió.' },
        m3: { fin: '¡Política lista! Cada decisión responde a una pregunta del negocio.' }
    };
    const ahora = {};
    /** Marca una pestaña como elegida al comenzar. */
    const marcar = (id, v) => $(`[data-accion="${id}"][data-v="${v}"]`).setAttribute('aria-pressed', 'true');

    /* ---------- RPO y RTO ---------- */
    const FREC = {
        noche: ['24 horas', { m: ['11:00 p. m. de ayer', '10 h 10 min'], t: ['11:00 p. m. de ayer', '18 h 20 min'] }, 'Con una copia cada noche puedes perder <b>todo un día de ventas</b>. Si el negocio acepta perder máximo 1 hora, no alcanza.', 1],
        hora: ['1 hora', { m: ['9:00 a. m.', '10 min'], t: ['5:00 p. m.', '20 min'] }, 'Copiar más seguido baja el RPO. En el peor caso pierdes una hora.'],
        wal: ['15 minutos', { m: ['9:00 a. m.', '10 min'], t: ['5:15 p. m.', '5 min'] }, 'No se copia toda la base cada 15 minutos: solo se envía el <b>registro de cambios</b> (WAL). Es liviano y casi no pierdes nada.']
    };
    const verPerder = () => {
        const [peor, horas, texto, alerta] = FREC[ahora.perder], [ultima, pierde] = horas[ahora.falla], tarde = ahora.falla === 't';
        $('#per-linea').innerHTML = flujo([caja('Última copia', 'lista', ultima), caja('Falla', 'mala', tarde ? '5:20 p. m.' : '9:10 a. m.'), caja('Servicio de vuelta', 'lista', tarde ? '7:20 p. m.' : '11:10 a. m.')]);
        $('#per-cuentas').innerHTML = datos([ ['Datos perdidos', pierde], ['Peor caso (RPO)', peor], ['Sin servicio (RTO)', '2 h']]);
        mostrar('#per-texto', `${texto} Restaurar tarda 2 horas en este ejemplo: eso se compara con el <b>RTO</b>.`).classList.toggle('alerta', !!alerta);
    };
    ACC.perder = b => { presionar(b); ahora.perder = b.dataset.v; verPerder(); visitar('perder', b.dataset.v, 3, b); };
    ACC.falla = b => { presionar(b); ahora.falla = b.dataset.v; verPerder(); };
    const iniciarPerder = () => { ahora.perder = 'noche'; ahora.falla = 't'; marcar('perder', 'noche'); marcar('falla', 't'); verPerder(); };

    /* ---------- Estrategias de copia ---------- */
    const DIAS = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
    const COPIAS = {
        com: [() => 10, (k, d) => k === d, 70, 'Restaurar es lo más simple: <b>una sola pieza</b>. Pero ocupa muchísimo espacio.'],
        dif: [k => k === 0 ? 10 : k, (k, d) => k === 0 || k === d, 31, 'Guarda lo que cambió <b>desde la última completa</b>. Crece cada día, pero siempre necesitas solo dos piezas.'],
        inc: [k => k === 0 ? 10 : 1, (k, d) => k <= d, 16, 'Guarda lo que cambió <b>desde la copia anterior</b>. Ocupa poco, pero necesitas toda la cadena: si falta una pieza, se rompe.']
    };
    const verCopias = () => {
        const [peso, usa, total, texto] = COPIAS[ahora.copias], d = +ahora.dia;
        $('#cop-barras').innerHTML = DIAS.map((t, k) => `<div class="barra-dia ${k > d ? 'nada' : usa(k, d) ? 'usa' : ''}">${peso(k)} GB<i style="height:${peso(k) * 7.5}%"></i>${t}${k <= d && usa(k, d) ? ' ✓' : ''}</div>`).join('');
        $('#cop-cuentas').innerHTML = datos([ ['Piezas necesarias', DIAS.filter((_, k) => k <= d && usa(k, d)).length], ['Espacio por semana', total + ' GB']]);
        mostrar('#cop-texto', texto + ' Las piezas que usas llevan ✓.');
    };
    ACC.copias = b => { presionar(b); ahora.copias = b.dataset.v; verCopias(); visitar('copias', b.dataset.v, 3, b); };
    ACC.dia = b => { presionar(b); ahora.dia = b.dataset.v; verCopias(); };
    const iniciarCopias = () => { ahora.copias = 'com'; ahora.dia = '4'; marcar('copias', 'com'); marcar('dia', '4'); verCopias(); };

    /* ---------- Regla 3-2-1 ---------- */
    const REGLA = {
        disco: [ ['mala', 'perdida'], ['lista', 'sirve'], ['lista', 'sirve'], 'La copia guardada en <b>el mismo disco</b> se habría perdido también. El NAS, que es un disco de red, te salva hoy mismo.'],
        robo: [ ['mala', 'perdida'], ['mala', 'perdida'], ['lista', 'sirve'], 'Se llevaron el servidor y el NAS. Solo queda la que estaba <b>fuera del sitio</b>. Lo mismo pasaría con un incendio.', 1],
        virus: [ ['mala', 'cifrada por el virus'], ['mala', 'cifrada por el virus'], ['lista', 'no se puede alterar'], 'El virus llega a todo lo que está <b>conectado a la red</b>. Por eso una copia debe estar desconectada o ser inmutable: nadie la puede cambiar.', 1],
        prueba: [ ['mala', 'se dañó'], ['viva', '¿servirá?'], ['viva', '¿servirá?'], 'Nadie lo sabe. La regla completa es <b>3-2-1-1-0</b>: una copia inmutable y cero errores al probar la restauración.', 1]
    };
    const iniciarRegla = explorar('regla', Object.keys(REGLA), v => {
        const r = REGLA[v];
        $('#reg-flujo').innerHTML = `<div class="fases">${['1. Servidor', '2. NAS de la oficina', '3. Nube, cifrada'].map((t, k) => caja(t, ...r[k])).join('')}</div>`;
        mostrar('#reg-texto', r[3]).classList.toggle('alerta', !!r[4]);
    });

    /* ---------- Lógica o física ---------- */
    const iniciarLogfis = decision('logfis', [
        ['Solo necesitas recuperar la tabla <code>contactos</code>.', 'log', 'Permite elegir una tabla. La física se restaura completa.', '¿con cuál puedes sacar una sola pieza?'],
        ['La base pesa 800 GB y necesitas poder volver a cualquier instante del día.', 'fis', 'Es rápida en bases grandes y, junto con el WAL, llega a cualquier segundo.', 'hay que combinarla con el registro de cambios.'],
        ['Vas a pasar la base de Windows con PostgreSQL 16 a Linux con PostgreSQL 18.', 'log', 'Son instrucciones, así que sirven en otra versión y otro sistema.', 'los archivos internos solo sirven en la misma versión y plataforma.'],
        ['Quieres una copia incremental: solo los bloques que cambiaron desde el lunes.', 'fis', 'Desde PostgreSQL 17, <code>pg_basebackup --incremental</code> lo hace, y <code>pg_combinebackup</code> arma la copia completa.', 'habla de bloques, que son partes de los archivos del servidor.']
    ]);

    /* ---------- Restaurar por partes ---------- */
    const PIEZAS = ['Estructura de la tabla', 'Datos', 'Clave primaria', 'Cédula única', 'Clave foránea'];
    const INCOMPLETA = {
        t: ['pg_restore -d sinu -t contactos sinu.dump', [1, '6 filas', 0, 0, 0], 'Parece que funcionó: volvieron las 6 filas. Pero <code>-t</code> <b>no trae las restricciones</b>. Ahora podrían entrar dos personas con la misma cédula.', 1],
        l: ['-- 1. Sacar la lista de piezas\npg_restore -l sinu.dump |\n  findstr contactos > lista_contactos.txt\n\n-- 2. Restaurar esas piezas\npg_restore -d sinu\n  -L lista_contactos.txt sinu.dump', [1, '6 filas', 1, 1, 1], 'La lista incluye las <b>cinco piezas</b>. En Linux se usa <code>grep</code> en vez de <code>findstr</code>. Después de restaurar, siempre revisa.'],
        d: ['pg_restore -d sinu --data-only\n  -t detalle_pedido sinu.dump', ['ya estaba', '22 filas', 'ya estaba', null, 'ya estaba'], 'La tabla seguía ahí, solo que vacía. Basta traer los datos: volvieron las <b>22 líneas</b>.']
    };
    const iniciarIncompleta = explorar('incompleta', Object.keys(INCOMPLETA), v => {
        const [sql, p, texto, alerta] = INCOMPLETA[v];
        mostrar('#inc-codigo', pre(sql));
        $('#inc-tabla').innerHTML = `<div class="caja-tabla" tabindex="0" role="region" aria-label="Piezas recuperadas"><table class="sql grande"><thead><tr><th>Pieza</th><th>¿Está?</th></tr></thead><tbody>${PIEZAS.map((t, k) =>
            p[k] === null ? '' : `<tr><td>${t}</td><td class="${p[k] ? 'si' : 'no'}">${p[k] === 0 ? '✕ Falta' : '✓ ' + (p[k] === 1 ? 'Sí' : p[k])}</td></tr>`).join('')}</tbody></table></div>`;
        mostrar('#inc-texto', texto).classList.toggle('alerta', !!alerta);
    });

    /* ---------- Punto en el tiempo ---------- */
    const META = h => `restore_command =\n  'copy "D:\\\\wal_archivo\\\\%f" "%p"'\nrecovery_target_time =\n  '2026-12-14 ${h}'\nrecovery_target_action = 'promote'`;
    const SEGUNDO = {
        dump: ['createdb sinu_prueba\npg_restore -d sinu_prueba sinu.dump', ['apagada', 'apagada', 'apagada'], '24.500', 'Perdido', 'Los precios vuelven, pero se pierden <b>todas las ventas del día</b>, también la de Jorge.', 1],
        a: [META('10:16:45'), ['lista', 'apagada', 'apagada'], '24.500', 'Perdido', 'Te quedaste corto. Jorge registró su venta tres segundos después.', 1],
        b: [META('10:17:13'), ['lista', 'lista', 'apagada'], '24.500', 'A salvo', '<b>Justo a tiempo.</b> El servidor repitió todo y se detuvo dos segundos antes del error. La venta de Jorge sigue ahí.'],
        c: [META('10:17:16'), ['lista', 'lista', 'mala'], '1.000', 'A salvo', 'Te pasaste: el servidor es obediente y <b>también repitió el error</b>. Hay que elegir un momento anterior.', 1]
    };
    const iniciarSegundo = explorar('segundo', Object.keys(SEGUNDO), v => {
        const [sql, e, precio, venta, texto, alerta] = SEGUNDO[v];
        $('#seg-linea').innerHTML = flujo([caja('10:16:42', e[0], 'copia base'), caja('10:16:48', e[1], 'pedido 111 de Jorge'), caja('10:17:15', e[2], 'UPDATE sin WHERE')]);
        mostrar('#seg-codigo', pre(sql));
        $('#seg-cuentas').innerHTML = datos([ ['Precio del arroz', '$' + precio], ['Pedido 111', venta]]);
        mostrar('#seg-texto', texto).classList.toggle('alerta', !!alerta);
    });

    /* ---------- Respaldo automático ---------- */
    const SOLO = {
        ok: [ ['lista', 'lista', 'lista', 'lista'], 'OK sinu_2026-12-14_1026.dump', 'Copia, comprueba que el archivo se pueda leer, lo anota en la bitácora y borra las copias de más de 7 días. Nadie tuvo que acordarse.'],
        dump: [ ['mala', 'apagada', 'lista', 'apagada'], '<span class="error">ERROR en el respaldo</span>', 'Se detiene y <b>deja el aviso</b>. No borra las copias viejas: son las únicas que tienes. Alguien debe leer la bitácora.', 1],
        leer: [ ['lista', 'mala', 'lista', 'apagada'], '<span class="error">ERROR: el archivo no se puede leer</span>', 'El archivo existe, pero está dañado. Sin esta revisión, te enterarías <b>el día del desastre</b>.', 1],
        rls: [ ['mala', 'apagada', 'lista', 'apagada'], '<span class="error">query would be affected by row-level\nsecurity policy for table "pedidos"</span>', 'El usuario <code>respaldos</code> solo vería algunas filas, y una copia a medias es peor que ninguna. Se arregla con <code>ALTER ROLE respaldos BYPASSRLS</code>.', 1]
    };
    const iniciarSolo = explorar('solo', Object.keys(SOLO), v => {
        const [e, sale, texto, alerta] = SOLO[v];
        $('#sol-flujo').innerHTML = flujo([ ['Copiar', 'pg_dump'], ['Revisar', 'pg_restore -l'], ['Anotar', 'bitacora.txt'], ['Limpiar', 'más de 7 días']].map(([t, n], k) => caja(t, e[k], n)));
        mostrar('#sol-consola', sale);
        mostrar('#sol-texto', texto).classList.toggle('alerta', !!alerta);
    });

    /* =====================================================
       EVALUACIÓN
       ===================================================== */
    const QUIZ = [
        { pregunta: 'La dueña de una tienda dice: «máximo puedo perder una hora de ventas». ¿Qué está definiendo?', opciones: ['El RTO', 'El RPO', 'La retención', 'La contraseña'], correcta: 1, bien: 'Habla de cuántos datos acepta perder.', mal: 'Habla de datos perdidos, no de tiempo sin servicio.', objetivo: 'o1' },
        { pregunta: 'Completa el domingo y diferencial los demás días. El daño es el jueves, después de la copia. ¿Qué restauras?', opciones: ['Solo la del jueves', 'La completa y las de lunes a jueves', 'La completa y la diferencial del jueves', 'Solo la completa'], correcta: 2, bien: 'La diferencial reúne todo lo que cambió desde la completa.', mal: 'La diferencial cuenta desde la última completa, no desde ayer.', objetivo: 'o1' },
        { pregunta: 'Guardas la base y dos copias en el mismo computador. ¿Qué parte de la regla 3-2-1 cumples?', opciones: ['Solo el 3', 'El 3 y el 2', 'Toda la regla', 'Solo el 1'], correcta: 0, bien: 'Son tres copias, pero en un solo medio y ninguna está fuera.', mal: 'Cuenta las copias, los medios y las que están en otro lugar.', objetivo: 'o1' },
        { pregunta: 'Restauraste una tabla con pg_restore -t y ahora acepta cédulas repetidas. ¿Qué pasó?', opciones: ['La copia tenía un virus', 'Se perdieron los datos', 'PostgreSQL quitó la tabla', 'No volvieron las restricciones'], correcta: 3, bien: 'Con -t vuelven la tabla y sus datos. Para todo lo demás se usa una lista con -L.', mal: 'Las filas volvieron. ¿Qué es lo que impide repetir?', objetivo: 'o2' },
        { pregunta: '¿Qué programa respalda los usuarios y roles de todo el servidor? Es ___ con la opción --globals-only.', respuesta: ['pg_dumpall', 'pgdumpall', 'pg dumpall'], bien: 'pg_dump guarda una base; pg_dumpall llega a todo el servidor.', mal: 'Se parece a pg_dump, pero termina con «todo» en inglés.', objetivo: 'o2' },
        { pregunta: 'Antes de tocar la base real, ¿dónde conviene restaurar la copia?', opciones: ['En una base nueva, para compararla', 'Encima de la base real', 'En una hoja de cálculo', 'En el celular'], correcta: 0, bien: 'Así revisas sin arriesgar lo que todavía está bien.', mal: 'Piensa en qué pasaría si la copia estuviera incompleta.', objetivo: 'o2' },
        { pregunta: 'Para volver a las 3:14 de la tarde, ¿qué necesitas?', opciones: ['Solo un pg_dump de anoche', 'Una copia física y el WAL guardado desde entonces', 'Solo el archivo de configuración', 'Reiniciar el servidor'], correcta: 1, bien: 'Parte de la copia y repite los cambios hasta esa hora.', mal: 'Hace falta un punto de partida y el registro de lo que pasó después.', objetivo: 'o3' },
        { pregunta: '¿Cuál es la única prueba de que una copia de verdad sirve?', opciones: ['Que el archivo pese mucho', 'Que la bitácora diga OK', 'Que esté en la nube', 'Restaurarla y comprobar los datos'], correcta: 3, bien: 'Además te dice cuánto tardas de verdad.', mal: 'Que el archivo exista no prueba que la base se pueda reconstruir.', objetivo: 'o3' }
    ];

    ova.arrancar({
        animaciones: { portada },
        acciones: { comprobar, responder, ...ACC },
        alClic,
        alIniciar: () => [iniciarPerder, iniciarCopias, iniciarRegla, iniciarLogfis, iniciarIncompleta, iniciarSegundo, iniciarSolo].forEach(f => f()),
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Excelente! Ningún UPDATE sin WHERE te va a quitar el sueño.' } }
    });
})();
