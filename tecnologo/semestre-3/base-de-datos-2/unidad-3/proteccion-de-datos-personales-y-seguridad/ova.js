/* =========================================================
   OVA Protección de datos personales y buenas prácticas de seguridad
   Bases de Datos II · Unidad 3 · Familia Laboratorio de código
   El motor común (comun/motor.js) se encarga de la navegación, el
   progreso, las insignias y la evaluación. Aquí va lo propio del tema.
   Los datos salen de recursos/bd_distribuidora_sinu_u3.sql.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-bd2-u3-proteccion-de-datos-personales-y-seguridad-v1',
        xpMax: 190,
        descubrimientos: ['ley', 'sal', 'cedula', 'cifrar', 'permiso', 'comilla', 'entrar'],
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
            const ok = c.dataset.ok.split('|').some(t => limpio(t) === limpio(c.value)); // «|» separa las respuestas válidas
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
        ley: ['Una tienda guarda teléfonos viejos que ya no son de sus clientes y nunca los actualiza. ¿Qué principio incumple?', ['Libertad', 'Veracidad', 'Confidencialidad'], 1, 'los datos deben ser ciertos, completos y estar al día.', 'busca el principio que pide datos al día.'],
        sal: ['Dos personas usan la misma contraseña. ¿Por qué sus hashes son distintos?', ['Porque cada hash usa su propia sal', 'Porque una contraseña está mal escrita', 'Porque el hash se puede descifrar'], 0, 'la sal es un texto al azar que se mezcla con la contraseña antes de calcular el hash.', '¿qué texto al azar se mezcla con la clave?'],
        cifrar: ['El vendedor solo debe reconocer al cliente por el final de su cédula. ¿Qué le das?', ['La clave de cifrado', 'Permiso sobre la tabla contactos', 'Una vista con la cédula enmascarada'], 2, 've lo necesario para reconocerlo y nunca recibe el número completo.', 'busca la opción que muestra solo una parte del dato.'],
        permiso: ['Luz Dary autorizó el uso de sus datos, pero no tiene correo. ¿Sale en la lista para el boletín?', ['Sí: basta con que autorice', 'No: la vista también exige correo', 'Sí, si mercadeo la necesita'], 1, 'la vista pide las dos cosas: autorización y correo.', 'lee el WHERE de la vista: tiene dos condiciones.'],
        comilla: ['¿Por qué el programa seguro devolvió 0 filas ante el ataque?', ['Porque le quitó las comillas al texto', 'Porque reconoció al atacante', 'Porque buscó una ciudad con ese texto'], 2, 'el valor viaja aparte y siempre se trata como dato, nunca como parte de la orden.', 'para el programa seguro, todo lo que escribes es el nombre de una ciudad.']
    };
    const MISIONES = {
        m1: { fin: '¡Inventario completo! No se puede cuidar un dato que nadie sabe que existe.' },
        m2: { partes: 2, fin: '¡Contactos blindados! Cifrados, con permiso y con derecho al olvido.' },
        m3: { fin: '¡Puerta cerrada! Parámetros siempre, y permisos mínimos por si algo falla.' }
    };

    /* ---------- Principios de la ley ---------- */
    const LEY = {
        leg: ['Usar los datos como lo permite la ley, no como a cada quien le parezca.', 'Las reglas de la empresa se escriben y se convierten en permisos, vistas y procedimientos.'],
        fin: ['Usar el dato solo para lo que le dijiste a la persona.', 'Una vista para cada uso: facturación tiene la suya y mercadeo otra.'],
        lib: ['Pedir autorización antes, y poder demostrarla.', 'Columnas <code>autoriza_datos</code> y <code>fecha_autorizacion</code>. Quien no autorizó, no aparece.'],
        ver: ['Que los datos sean ciertos, completos y estén al día.', 'Restricciones <code>NOT NULL</code>, <code>CHECK</code> y <code>UNIQUE</code>, y una forma fácil de corregir.'],
        tra: ['La persona puede preguntar qué datos tienes de ella.', 'Una consulta que reúna todo sobre un titular. La respuesta debe llegar en máximo <b>10 días hábiles</b>.'],
        acc: ['Que solo vean los datos las personas autorizadas.', 'Roles con mínimo privilegio, permisos por columna y seguridad por filas.'],
        seg: ['Evitar que se pierdan, se cambien o se roben.', 'Hash de contraseñas, cifrado, conexiones seguras y copias protegidas.'],
        con: ['Guardar la reserva, incluso después de irse de la empresa.', 'Quien se va pierde el acceso de inmediato: <code>NOLOGIN</code>.']
    };
    const iniciarLey = explorar('ley', Object.keys(LEY), v => { mostrar('#ley-pide', LEY[v][0]); mostrar('#ley-base', LEY[v][1]); });

    /* ---------- Contraseñas ---------- */
    const HASH = { camila: '$2a$10$ZPcOy7Atq6ul8n.Cwi1MJ.J3zezktr2c973FKireq1mvgb3KYhXJy', jorge: '$2a$10$.JtcyY7eu7NCrBwPrU7JV.c5YNjZVIvlADnZ2Vrubl7Y7RC8GrXlW' };
    const SAL = {
        camila: ['camila', 'Sinu.2026*', 't', 'Correcta. La base no descifró nada: volvió a calcular la huella con la misma <b>sal</b> y comparó.'],
        jorge: ['jorge', 'Sinu.2026*', 't', 'Correcta también. Es la misma contraseña, pero su hash es <b>totalmente distinto</b>: cada uno tiene una sal, un texto al azar que se mezcla con la clave. Así nadie sabe quiénes la comparten.'],
        mal: ['camila', 'sinu.2026*', 'f', 'Una sola letra distinta y la huella ya no coincide. <code>bcrypt</code> es lento a propósito: probar millones de claves tardaría muchísimo.', 1]
    };
    const iniciarSal = explorar('sal', Object.keys(SAL), v => {
        const [quien, clave, r, texto, alerta] = SAL[v];
        mostrar('#sal-codigo', pre(`SELECT clave_hash =\n  crypt('${clave}', clave_hash)\n  AS clave_correcta\nFROM usuarios_app\nWHERE usuario = '${quien}';`));
        mostrar('#sal-consola', ` clave_correcta\n----------------\n <span class="${r === 't' ? 'bien' : 'error'}">${r}</span>`);
        $('#sal-tabla').innerHTML = `<div class="caja-tabla" tabindex="0" role="region" aria-label="Usuarios de la aplicación"><table class="sql"><thead><tr><th>usuario</th><th>clave_hash</th></tr></thead><tbody>${Object.entries(HASH).map(([u, h]) => `<tr class="${u === quien ? 'ojo' : ''}"><td>${u}</td><td class="hash">${h}</td></tr>`).join('')}</tbody></table></div>`;
        mostrar('#sal-texto', texto).classList.toggle('alerta', !!alerta);
    });

    /* ---------- El hash de la cédula ---------- */
    const CED = 'fbcd3619723cab5be8c40d76310485551bc6\n430f1d19d27269058ad43e7553f5';
    const BUSCA = "SELECT '10670' || lpad(n::text, 5, '0')\nFROM generate_series(0, 99999) AS n\nWHERE encode(digest('10670' ||\n  lpad(n::text, 5, '0'), 'sha256'), 'hex')\n  = 'fbcd3619…7553f5';";
    const PASOS_CED = [
        ["SELECT encode(digest('••••••••••',\n  'sha256'), 'hex');", CED, '10 dígitos', '—', 'Parece imposible de leer. Y es verdad: este hash <b>no se puede devolver</b>.'],
        ["SELECT encode(digest('10670•••••',\n  'sha256'), 'hex');", CED, '5 dígitos', '—', 'Pero un atacante sabe algo: en este ejemplo, las cédulas de la región <b>empiezan por 10670</b>. Solo faltan 5 dígitos.'],
        [BUSCA, '0 … 1 … 2 … 99999', '100.000', '—', 'No necesita devolver el hash. <b>Prueba</b> las 100.000 cédulas posibles, calcula el hash de cada una y compara.'],
        [BUSCA, '<span class="error"> 1067000101</span>\n(1 row)\n\nTime: 269,142 ms', '100.000', '¼ de segundo', '<b>Descubierta.</b> Tardó menos que un parpadeo.'],
        ['-- ¿Necesitas volver a leerla?  Cífrala\n-- ¿No la necesitas?            No la guardes', 'Cédulas, teléfonos, fechas:\npocos valores posibles', 'Pocas', 'Muy poco', 'El hash sirve para <b>contraseñas</b>, con sal y un método lento. Un dato con pocos valores posibles se cifra o, mejor, no se guarda.']
    ];
    const iniciarCedula = recorrido('cedula', PASOS_CED.length, i => {
        const [sql, sale, faltan, tiempo, texto] = PASOS_CED[i];
        mostrar('#ced-codigo', pre(sql)); mostrar('#ced-consola', sale);
        $('#ced-cuentas').innerHTML = datos([ [i < 2 ? 'Falta adivinar' : 'Posibilidades', faltan], ['Tiempo', tiempo]]);
        mostrar('#ced-texto', texto).classList.toggle('alerta', i === 3);
    });

    /* ---------- Cifrado y enmascaramiento ---------- */
    const LEER = c => `SELECT pgp_sym_decrypt(\n  cedula_cifrada, '${c}')\nFROM contactos\nWHERE id_contacto = 1;`;
    const CIFRAR = {
        guarda: ["UPDATE contactos SET cedula_cifrada =\n  pgp_sym_encrypt(cedula,\n    'Clave-Secreta-Sinu-2026');", () => tabla(['contacto', 'cedula_cifrada'], [ ['Rosa', 'c30d04070302b036…'], ['Pedro Julio', 'c30d04070302395c…']]), 'Quien abra la tabla solo ve esto. Después de comprobar que se puede leer, se elimina la columna original.'],
        bien: [LEER('Clave-Secreta-Sinu-2026'), () => '<pre class="consola corta"> cedula\n------------\n 1067000101</pre>', 'Con la clave vuelve el dato original. El problema ahora es <b>cuidar la clave</b>: aquí se ve porque es un ejemplo. En la vida real se guarda fuera de la base.'],
        mal: [LEER('clave-equivocada'), () => `<pre class="consola corta">${error('Wrong key or corrupt data')}</pre>`, 'Sin la clave correcta, el dato no sirve para nada. Robar la tabla no basta.', 1],
        mask: ["CREATE VIEW v_contactos_comercial AS\nSELECT nombre,\n  '******' || right(cedula, 4) AS cedula,\n  left(telefono, 3) || '****'\n    || right(telefono, 3) AS telefono\nFROM contactos;", () => tabla(['nombre', 'cedula', 'telefono'], [ ['Rosa', '******0101', '300****001'], ['Pedro Julio', '******0202', '300****002'], ['Luz Dary', '******0303', '300****003']]), 'El vendedor recibe permiso sobre la <b>vista</b>, no sobre la tabla. Ojo: una vista usa los permisos de su dueño y se salta la seguridad por filas, salvo que la crees con <code>security_invoker</code>.']
    };
    const iniciarCifrar = explorar('cifrar', Object.keys(CIFRAR), v => {
        const [sql, sale, texto, alerta] = CIFRAR[v];
        mostrar('#cif-codigo', pre(sql)); mostrar('#cif-sale', sale());
        mostrar('#cif-texto', texto).classList.toggle('alerta', !!alerta);
    });

    /* ---------- Autorización y supresión ---------- */
    const CONT = [ ['Rosa Martínez', 'rosa.martinez@correo.co', 1], ['Pedro Julio Arrieta', 'pjarrieta@correo.co', 1], ['Luz Dary Hoyos', null, 1], ['Ramiro Doria', 'rdoria@correo.co', 0], ['Ana Lucía Petro', 'analucia@correo.co', 1], ['Héctor Sáenz', 'hsaenz@correo.co', 0]]
        .map(([n, e, a]) => [n, e, a ? 'Sí' : 'No']);
    const PERMISO = {
        todo: [CONT, f => f[2] === 'No' ? 'ojo' : '', 'SELECT nombre, email, autoriza_datos\nFROM contactos;', 'Hay seis personas, pero dos <b>no autorizaron</b> el uso de sus datos. Si mercadeo recibe esta tabla, alguien tendrá que acordarse de filtrar.', 1],
        merc: [CONT.filter(f => f[2] === 'Sí' && f[1]), () => 'viva', 'CREATE VIEW v_contactos_mercadeo AS\nSELECT nombre, email FROM contactos\nWHERE autoriza_datos\n  AND email IS NOT NULL;', 'La regla quedó <b>dentro de la vista</b>. Solo aparecen quienes autorizaron y tienen correo. Nadie tiene que acordarse.'],
        supr: [CONT.map(f => f[0] === 'Ramiro Doria' ? ['Titular suprimido', null, 'No'] : f), f => f[0] === 'Titular suprimido' ? 'ojo' : '', 'CALL sp_suprimir_contacto(4);\n-- NOTICE: Datos personales del\n--         contacto 4 suprimidos', 'No se borra la fila, porque otras tablas pueden depender de ella: se quitan <b>los datos que lo identifican</b>. Ojo con las copias de seguridad viejas: ahí sigue su nombre.']
    };
    const iniciarPermiso = explorar('permiso', Object.keys(PERMISO), v => {
        const [filas, clase, sql, texto, alerta] = PERMISO[v];
        mostrar('#prm-tabla', tabla(['nombre', 'email', '¿autorizó?'], filas, { clase }));
        mostrar('#prm-codigo', pre(sql));
        mostrar('#prm-texto', texto).classList.toggle('alerta', !!alerta);
    });

    /* ---------- Inyección SQL ---------- */
    const marca = (antes, ataque, despues) => `<pre class="codigo chico"><code>${pintar(antes)}<span class="ataque">${escapar(ataque)}</span>${pintar(despues)}</code></pre>`;
    const PIDE = 'SELECT nombre, email FROM clientes\nWHERE ciudad = ';
    const COMILLA = {
        lorica: [PIDE + "'", 'Lorica', "'", 'Tienda Doña Ana | donaana@correo.co\n(1 row)', 'Tienda Doña Ana | donaana@correo.co\n(1 row)', 'Con una ciudad normal, los dos programas hacen lo mismo. Por eso el error pasa inadvertido.'],
        or: [PIDE + "'", "x' OR '1'='1", "'", '<span class="error">Tienda La Esquina, Minimercado El Sinú,\nAutoservicio Cereté…\n(7 rows): todos los clientes</span>', '(0 rows)', "La comilla <b>cerró el texto</b> y lo demás se volvió parte de la orden. Como '1'='1' siempre es cierto, salieron todos.", 1],
        union: [PIDE + "'", "x' UNION SELECT\nnombre, cedula FROM contactos --", "'", '<span class="error">Rosa Martínez Galván | 1067000101\nAna Lucía Petro      | 1067000505\n… las cédulas de los contactos</span>', '(0 rows)', 'Con un simple buscador de ciudades sacó datos de <b>otra tabla</b>. En el programa seguro se buscó una ciudad con ese nombre tan raro: no existe.', 1]
    };
    const iniciarComilla = explorar('comilla', Object.keys(COMILLA), v => {
        const [a, ataque, z, mal, bien, texto, alerta] = COMILLA[v];
        mostrar('#com-mal', marca(a, ataque, z));
        mostrar('#com-bien', `<pre class="codigo chico"><code>${pintar(PIDE + '%s')}\n\nvalor: ${escapar(ataque)}</code></pre>`);
        mostrar('#com-sale-mal', mal); mostrar('#com-sale-bien', bien);
        mostrar('#com-texto', texto).classList.toggle('alerta', !!alerta);
    });

    /* ---------- pg_hba.conf ---------- */
    const iniciarEntrar = decision('entrar', [
        ['Camila se conecta a <code>sinu</code> desde la oficina, con conexión cifrada.', 'si', 'Coincide con la segunda línea: es vendedora, está en la red correcta y usa SSL. Solo falta su contraseña.', 'busca la línea de rol_vendedor.'],
        ['Camila intenta lo mismo desde el wifi de su casa.', 'no', 'Su dirección no es de la oficina. Ninguna línea la deja pasar, hasta que llega a <b>reject</b>.', 'compara desde dónde se conecta.'],
        ['Alguien intenta entrar como <code>postgres</code> desde un computador de la oficina.', 'no', 'El superusuario solo puede entrar desde el propio servidor.', 'mira la dirección de la primera línea.'],
        ['Laura se conecta desde la oficina, pero <b>sin cifrar</b> la conexión.', 'no', 'Su línea dice <b>hostssl</b>. Sin SSL no coincide y termina en la última línea.', 'fíjate en la primera palabra de su línea.']
    ]);

    /* =====================================================
       EVALUACIÓN
       ===================================================== */
    const QUIZ = [
        { pregunta: 'Un gimnasio guarda tu teléfono y decide para qué lo usa. ¿Qué papel tiene el gimnasio?', opciones: ['Titular', 'Encargado', 'Responsable del tratamiento', 'Autoridad de control'], correcta: 2, bien: 'Es quien decide sobre los datos. El titular eres tú.', mal: 'Piensa en quién toma las decisiones sobre esos datos.', objetivo: 'o1' },
        { pregunta: 'Diste tu correo para recibir una factura y ahora te llega publicidad. ¿Qué principio se incumple?', opciones: ['Finalidad', 'Veracidad', 'Legalidad de la factura', 'Transparencia'], correcta: 0, bien: 'El dato se usó para algo distinto a lo que te dijeron.', mal: 'Compara para qué lo pidieron y para qué lo usaron.', objetivo: 'o1' },
        { pregunta: 'Preguntas a una empresa qué datos tiene de ti. Debe responderte en máximo ___ días hábiles.', respuesta: ['10', 'diez'], bien: 'Es el plazo para las consultas. Para los reclamos son 15.', mal: 'Lo viste en el principio de transparencia.', objetivo: 'o1' },
        { pregunta: '¿Cómo se guardan las contraseñas de una aplicación?', opciones: ['En texto, en una tabla oculta', 'Con un hash lento y con sal, como bcrypt', 'Cifradas, con la clave al lado', 'Con MD5, porque es rápido'], correcta: 1, bien: 'No se pueden devolver y probarlas una por una es muy lento.', mal: 'Nadie, ni el administrador, debería poder leerlas.', objetivo: 'o2' },
        { pregunta: 'Necesitas volver a leer el número de documento de un cliente para facturarle. ¿Qué haces?', opciones: ['Guardas su hash SHA-256', 'Lo guardas en un comentario', 'Lo enmascaras en la tabla', 'Lo cifras y guardas la clave en otro lugar'], correcta: 3, bien: 'El cifrado sí se puede devolver, pero solo con la clave.', mal: 'Con un hash ya no podrías leerlo.', objetivo: 'o2' },
        { pregunta: 'Una persona pidió borrar sus datos. La semana siguiente restauras una copia vieja. ¿Qué debes hacer?', opciones: ['Nada: ya se había borrado', 'Volver a aplicar la supresión', 'Pedirle otra vez sus datos', 'Borrar todas las copias'], correcta: 1, bien: 'La copia vieja todavía tenía sus datos.', mal: '¿Qué contenía esa copia el día que se hizo?', objetivo: 'o2' },
        { pregunta: '¿Cuál es la mejor defensa contra la inyección SQL?', opciones: ['Enviar los valores como parámetros', 'Esconder el buscador', 'Pedirle al usuario que no use comillas', 'Usar una base más grande'], correcta: 0, bien: 'Lo que escribe el usuario siempre se trata como dato.', mal: 'El valor debe viajar separado de la orden.', objetivo: 'o3' },
        { pregunta: 'En pg_hba.conf, la primera línea que coincide dice «reject» y la siguiente te permitiría entrar. ¿Qué pasa?', opciones: ['Entras, porque una línea lo permite', 'La base te pregunta', 'Se suman las dos', 'Te rechaza'], correcta: 3, bien: 'Se aplica la primera que coincida. El orden importa.', mal: 'El portero lee de arriba abajo y se detiene en la primera.', objetivo: 'o3' }
    ];

    ova.arrancar({
        animaciones: { portada },
        acciones: { comprobar, responder, ...ACC },
        alClic,
        alIniciar: () => [iniciarLey, iniciarSal, iniciarCedula, iniciarCifrar, iniciarPermiso, iniciarComilla, iniciarEntrar].forEach(f => f()),
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Excelente! Cuidas los datos como si fueran tuyos.' } }
    });
})();
