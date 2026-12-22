/* =========================================================
   OVA Sentencias DML y operaciones CRUD · Familia Laboratorio de código
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-base-de-datos-dml-crud-v1',
        xpMax: 120,
        descubrimientos: ['insert', 'select', 'update', 'espejo', 'delete', 'app'],
        iconoDescubrimientos: 'search',
        colores: ['#22c55e', '#fbbf24', '#16a34a', '#f59e0b', '#86efac']
    });
    const { $, $$, I, mezclar, descubrir, completarMision, registrar } = ova;

    /** Mensaje de una misión. Se detiene la animación anterior para que el texto
        nunca quede transparente cuando se responde muy rápido. */
    const retro = (id, ok, html) => {
        const r = $(`[data-retro="${id}"]`);
        gsap.killTweensOf(r);
        gsap.set(r, { clearProps: 'transform,opacity' });
        ova.retro(id, ok, html);
    };

    /* Cada componente agrega aquí lo que hace al iniciar y al pulsar un botón */
    const alInicio = [], alPulsar = [];

    /* =====================================================
       COMPONENTES
       ===================================================== */
    /** Tabla de una base de datos, para pintarla dentro de una lámina.
        marca: función (fila, n) que devuelve una clase para la fila. */
    const tabla = (nombre, columnas, filas, marca = () => '') => `<div class="tabla-bd" data-desliza><p class="tabla-nombre">${I('database')} ${nombre}</p><table>
        <thead><tr>${columnas.map(c => `<th>${c}</th>`).join('')}</tr></thead>
        <tbody>${filas.map((f, n) => `<tr class="${marca(f, n)}">${f.map(v => `<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

    /** Pregunta de comprobación de un descubrimiento. Al terminar de explorar aparece un botón en «fila» y,
        con él, una pregunta en el lugar de «zona». Los XP llegan al acertar; si falla, hay pista y otro intento.
        ops: [texto] es la correcta; [texto, pista] son las demás. */
    function comprobacion(id, zona, fila, { p, ops, bien }) {
        const abrir = document.createElement('button'), caja = document.createElement('div');
        let resuelta = false;
        abrir.type = 'button'; abrir.className = 'abre-pregunta'; abrir.hidden = true;
        abrir.innerHTML = `${I('circle-help')} Responde y gana 10 XP`;
        caja.className = 'panel pregunta'; caja.hidden = true; caja.setAttribute('aria-live', 'polite');
        caja.innerHTML = `<p>${p}</p><div class="opciones">${mezclar(ops).map(o => `<button type="button" data-op="${ops.indexOf(o)}">${o[0]}</button>`).join('')}</div><p class="retro"></p>`;
        fila.append(abrir); zona.after(caja);
        const ver = si => { caja.hidden = !si; zona.hidden = si; abrir.setAttribute('aria-pressed', String(si)); };
        alPulsar.push(b => {
            if (b === abrir) { ver(true); return true; }
            if (!caja.contains(b)) return false;
            if (resuelta) return true;
            const pista = ops[+b.dataset.op][1], r = $('.retro', caja);
            resuelta = !pista;
            $$('.opciones button', caja).forEach(x => x.classList.remove('mal'));
            b.classList.add(pista ? 'mal' : 'ok');
            r.className = `retro ${pista ? 'mal' : 'ok'}`;
            r.innerHTML = pista ? `${I('circle-help')} ${pista} Intenta otra vez.` : `${I('circle-check')} ${bien}`;
            if (resuelta) descubrir(id, b);
            return true;
        });
        return { mostrar: () => { abrir.hidden = false; }, cerrar: () => ver(false) };
    }

    /** Explorar: botones [data-ver] que cambian un panel. Al ver todas las opciones aparece la pregunta del descubrimiento. */
    function explorar(id, opciones, descubre, pregunta) {
        const caja = $(`[data-explorar="${id}"]`), panel = $('[data-panel]', caja), botones = $$('[data-ver]', caja);
        const vistas = new Set();
        const prueba = pregunta && comprobacion(descubre, panel, $('.opciones', caja), pregunta);
        const pintar = b => {
            if (prueba) prueba.cerrar();
            vistas.add(b.dataset.ver);
            botones.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
            panel.innerHTML = opciones[b.dataset.ver];
        };
        alPulsar.push(b => {
            if (!botones.includes(b)) return false;
            pintar(b);
            gsap.fromTo(panel, { opacity: .2, y: 8 }, { opacity: 1, y: 0, duration: .35, clearProps: 'transform,opacity' });
            if (prueba && vistas.size === botones.length) prueba.mostrar();
            return true;
        });
        alInicio.push(() => pintar(botones[0]));
    }

    /** Pasos: avanza una explicación con «Paso». Cada paso tiene una nota y, si hace falta, una acción.
        En el último aparece la pregunta del descubrimiento. */
    function pasos(id, lista, { inicio, limpiar, descubre, pregunta }) {
        const caja = $(`[data-pasos="${id}"]`), nota = $('[data-pasos-nota]', caja), cuenta = $('[data-pasos-cuenta]', caja);
        const bPaso = $('[data-paso]', caja), bReinicio = $('[data-reinicio]', caja);
        const prueba = pregunta && comprobacion(descubre, nota, $('.botones', caja), pregunta);
        let k = 0;
        const contar = () => { cuenta.textContent = `Paso ${k} de ${lista.length}`; bPaso.disabled = k === lista.length; };
        const reiniciar = () => { k = 0; if (prueba) prueba.cerrar(); nota.innerHTML = inicio; limpiar(caja); contar(); };
        alPulsar.push(b => {
            if (b === bReinicio) { reiniciar(); return true; }
            if (b !== bPaso) return false;
            const p = lista[k++];
            if (prueba) prueba.cerrar();
            nota.innerHTML = p.nota;
            if (p.hacer) p.hacer(caja);
            gsap.fromTo(nota, { opacity: .2 }, { opacity: 1, duration: .35 });
            contar();
            if (k === lista.length && prueba) prueba.mostrar();
            return true;
        });
        alInicio.push(reiniciar);
    }

    /** Sopa de letras con pistas: toca la primera y la última letra de cada palabra (→ o ↓). */
    function sopa(id, { lado, palabras, xp, insignia, fin }) {
        const caja = $(`[data-sopa="${id}"]`), halladas = new Set();
        let letras = [], lugares = {}, inicio = null;
        /** Busca un lugar libre para la palabra. Devuelve false si no lo encuentra. */
        const ubicar = p => {
            for (let intento = 0; intento < 200; intento++) {
                const horizontal = Math.random() < .5, libre = lado - p.length + 1;
                const f = Math.floor(Math.random() * (horizontal ? lado : libre)), c = Math.floor(Math.random() * (horizontal ? libre : lado));
                const celdas = [...p].map((_, n) => f * lado + c + n * (horizontal ? 1 : lado));
                if (celdas.every((i, n) => !letras[i] || letras[i] === p[n])) {
                    celdas.forEach((i, n) => { letras[i] = p[n]; });
                    lugares[p] = celdas;
                    return true;
                }
            }
            return false;
        };
        const armar = () => {
            const deLargaACorta = palabras.map(p => p[0]).sort((a, b) => b.length - a.length);
            do { letras = Array(lado * lado).fill(''); lugares = {}; } while (!deLargaACorta.every(ubicar));
            letras = letras.map(l => l || 'ABCDEFGHIJLMNOPQRSTUVYZ'[Math.floor(Math.random() * 23)]);
        };
        alInicio.push(() => {
            armar();
            caja.innerHTML = `<div class="sopa-letras" style="--lado:${lado}">${letras.map((l, i) => `<button type="button" data-celda="${i}" aria-label="${l}, fila ${Math.floor(i / lado) + 1}, columna ${i % lado + 1}">${l}</button>`).join('')}</div>
                <ol class="sopa-pistas">${palabras.map(([p, pista]) => `<li data-palabra="${p}"><span>${pista}</span> <em>${p.length} letras</em></li>`).join('')}</ol>`;
        });
        alPulsar.push(b => {
            if (!caja.contains(b)) return false;
            const i = +b.dataset.celda;
            if (inicio === null) { inicio = i; b.classList.add('elegida'); return true; }
            const a = Math.min(inicio, i), z = Math.max(inicio, i);
            $('.elegida', caja).classList.remove('elegida');
            inicio = null;
            if (a === z) return true;
            const p = Object.keys(lugares).find(w => lugares[w][0] === a && lugares[w][w.length - 1] === z);
            if (!p) { retro(id, false, 'Ahí no está completa ninguna palabra. Toca la primera letra y luego la última.'); return true; }
            lugares[p].forEach(n => $(`[data-celda="${n}"]`, caja).classList.add('hallada'));
            const li = $(`[data-palabra="${p}"]`, caja);
            li.classList.add('hallada'); $('em', li).textContent = p;
            halladas.add(p);
            if (halladas.size === palabras.length) retro(id, true, completarMision(id, insignia, xp, b) ? fin : '¡Sopa completa! Ya habías completado esta misión.');
            else retro(id, true, `¡Encontraste ${p}! Van ${halladas.size} de ${palabras.length}.`);
            return true;
        });
    }

    /** Misión de clasificar: una tarjeta a la vez y un botón por categoría. */
    function clasificar(id, { zonas, tarjetas, xp, insignia, pista, fin }) {
        const caja = $(`[data-clasificar="${id}"]`), claves = Object.keys(zonas);
        let orden = [], k = 0;
        const pintar = () => {
            const listo = k === orden.length;
            caja.innerHTML = `<div class="clas-tarjeta" aria-live="polite">${listo ? `${I('circle-check')} Todo clasificado` : `<span>${orden[k].t}</span>`}</div>
                <p class="clas-cuenta">${Math.min(k + 1, orden.length)} de ${orden.length}</p>
                <div class="clas-zonas">${claves.map(z => `<button type="button" data-zona="${z}" ${listo ? 'disabled' : ''}>${I(zonas[z].icono)}<b>${zonas[z].nombre}</b>${zonas[z].nota ? `<small>${zonas[z].nota}</small>` : ''}<span class="clas-puntos">${orden.slice(0, k).filter(t => t.z === z).map(() => '<i></i>').join('')}</span></button>`).join('')}</div>
                ${listo ? `<button type="button" class="btn btn-suave" data-otra>${I('rotate-ccw')} Repetir</button>` : ''}`;
        };
        const empezar = () => { orden = mezclar(tarjetas); k = 0; pintar(); };
        alPulsar.push(b => {
            if (!caja.contains(b)) return false;
            if (b.dataset.otra !== undefined) { empezar(); retro(id, true, ''); return true; }
            const t = orden[k];
            if (b.dataset.zona === t.z) {
                k++;
                if (k < orden.length) retro(id, true, `${I('circle-check')} ${t.si}`);
                else retro(id, true, `${I('circle-check')} ${t.si} ${completarMision(id, insignia, xp, caja) ? fin : '¡Todo correcto! Ya habías completado esta misión.'}`);
                pintar();
                gsap.fromTo($('.clas-tarjeta', caja), { x: 40, opacity: 0 }, { x: 0, opacity: 1, duration: .35 });
            } else {
                retro(id, false, `${I('circle-help')} ${t.no || pista}`);
                gsap.fromTo($('.clas-tarjeta', caja), { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1, .3)' });
            }
            return true;
        });
        alInicio.push(empezar);
    }

    /* =====================================================
       CONTENIDO
       ===================================================== */
    const COLS = ['id', 'nombre', 'email', 'estado'];
    const GENTE = [
        ['1', 'Ana Ruiz', 'ana@correo.com', 'activo'],
        ['2', 'Luis Mora', 'luis@correo.com', 'inactivo'],
        ['3', 'Ana Vega', 'vega@correo.com', 'activo']
    ];
    const usuarios = (filas, marca) => tabla('usuarios', COLS, filas, marca);

    /* INSERT: las columnas y los valores van en el mismo orden */
    const NUEVO = ['4', 'Juan Pérez', 'juan@correo.com', 'activo'];
    const pintarInsert = (codigo, filas, marca) => caja => {
        $('[data-codigo]', caja).innerHTML = codigo;
        $('[data-tabla]', caja).innerHTML = usuarios(filas, marca);
    };
    pasos('insert', [
        { nota: '<b>1. Dices en qué tabla y en qué columnas.</b> El id no se escribe: la base de datos lo pone sola.', hacer: pintarInsert(`<pre class="codigo"><code><span class="linea"><span class="kw">INSERT</span> <span class="kw">INTO</span> usuarios</span><span class="linea activa">  (nombre, email, estado)</span></code></pre>`, GENTE) },
        { nota: '<b>2. Escribes los valores en el mismo orden.</b> El primero va a la primera columna, el segundo a la segunda…', hacer: pintarInsert(`<pre class="codigo"><code><span class="linea"><span class="kw">INSERT</span> <span class="kw">INTO</span> usuarios</span><span class="linea">  (nombre, email, estado)</span><span class="linea"><span class="kw">VALUES</span></span><span class="linea activa">  (<span class="str">'Juan Pérez'</span>, <span class="str">'juan@correo.com'</span>,</span><span class="linea activa">   <span class="str">'activo'</span>);</span></code></pre>`, GENTE) },
        { nota: '<b>3. Se ejecuta y aparece la fila.</b> Juan ya existe en la aplicación.', hacer: pintarInsert(`<pre class="codigo"><code><span class="linea"><span class="kw">INSERT</span> <span class="kw">INTO</span> usuarios</span><span class="linea">  (nombre, email, estado)</span><span class="linea"><span class="kw">VALUES</span></span><span class="linea">  (<span class="str">'Juan Pérez'</span>, <span class="str">'juan@correo.com'</span>,</span><span class="linea">   <span class="str">'activo'</span>);</span><span class="linea"><span class="cm">-- 1 fila insertada</span></span></code></pre>`, [...GENTE, NUEVO], (f, n) => (n === 3 ? 'cambio' : '')) },
        { nota: '<b>¿Y si cambias el orden?</b> El correo queda en el nombre y el nombre en el correo. La base de datos no lo nota: son textos.', hacer: pintarInsert(`<pre class="codigo"><code><span class="linea"><span class="kw">INSERT</span> <span class="kw">INTO</span> usuarios</span><span class="linea">  (nombre, email, estado)</span><span class="linea"><span class="kw">VALUES</span></span><span class="linea activa">  (<span class="str">'juan@correo.com'</span>, <span class="str">'Juan Pérez'</span>,</span><span class="linea">   <span class="str">'activo'</span>);</span><span class="linea"><span class="cm">-- 1 fila insertada</span></span></code></pre>`, [...GENTE, ['4', 'juan@correo.com', 'Juan Pérez', 'activo']], (f, n) => (n === 3 ? 'error' : '')) }
    ], { inicio: 'Una app de domicilios de Montería va a registrar a Juan Pérez. Pulsa <b>Paso</b>.', limpiar: pintarInsert(`<pre class="codigo"><code><span class="linea"><span class="cm">-- Aquí se arma la sentencia</span></span></code></pre>`, GENTE), descubre: 'insert', pregunta: {
        p: 'Ejecutas INSERT INTO usuarios (nombre, email) VALUES (\'sara@correo.com\', \'Sara\'); ¿Qué pasa?',
        ops: [['Se guarda con los datos cruzados'], ['La base de datos corrige el orden', 'No lo nota: las dos columnas aceptan textos.'], ['Se rechaza por el orden', 'Las dos columnas aceptan textos, así que no hay error.']],
        bien: 'Correcto: los valores entran en el orden en que los escribes.'
    } });

    /* SELECT: cuatro formas de preguntar */
    explorar('select', {
        todo: `<div class="dos"><pre class="codigo"><code><span class="linea"><span class="kw">SELECT</span> * <span class="kw">FROM</span> usuarios;</span></code></pre>${usuarios(GENTE)}</div><p>El <b>asterisco</b> trae todas las columnas. Sirve para aprender, pero puede traer datos que no necesitas.</p>`,
        columnas: `<div class="dos"><pre class="codigo"><code><span class="linea"><span class="kw">SELECT</span> nombre, email</span><span class="linea"><span class="kw">FROM</span> usuarios;</span></code></pre>${tabla('resultado', ['nombre', 'email'], GENTE.map(f => [f[1], f[2]]))}</div><p>Pides <b>solo las columnas</b> que vas a mostrar. Es más rápido y no expone datos privados, como contraseñas.</p>`,
        filtro: `<div class="dos"><pre class="codigo"><code><span class="linea"><span class="kw">SELECT</span> nombre, email</span><span class="linea"><span class="kw">FROM</span> usuarios</span><span class="linea activa"><span class="kw">WHERE</span> estado = <span class="str">'activo'</span>;</span></code></pre>${tabla('resultado', ['nombre', 'email'], [ [GENTE[0][1], GENTE[0][2]], [GENTE[2][1], GENTE[2][2]]])}</div><p><b>WHERE</b> es el filtro: deja pasar solo las filas que cumplen la condición. Luis está inactivo y no aparece.</p>`,
        orden: `<div class="dos"><pre class="codigo"><code><span class="linea"><span class="kw">SELECT</span> nombre, email</span><span class="linea"><span class="kw">FROM</span> usuarios</span><span class="linea"><span class="kw">WHERE</span> estado = <span class="str">'activo'</span></span><span class="linea activa"><span class="kw">ORDER</span> <span class="kw">BY</span> nombre <span class="kw">DESC</span>;</span></code></pre>${tabla('resultado', ['nombre', 'email'], [ [GENTE[2][1], GENTE[2][2]], [GENTE[0][1], GENTE[0][2]]])}</div><p><b>ORDER BY</b> ordena el resultado. Con <b>DESC</b> va de mayor a menor, o de la Z a la A.</p>`
    }, 'select', {
        p: '¿Qué línea deja ver solo a los usuarios inactivos?',
        ops: [['WHERE estado = \'inactivo\''], ['ORDER BY estado', 'Ordena las filas, pero las muestra todas.'], ['SELECT estado', 'Elige una columna, pero trae todas las filas.']],
        bien: 'Correcto: WHERE deja pasar solo las filas que cumplen la condición.'
    });

    /* UPDATE con y sin WHERE */
    explorar('update', {
        con: `<div class="dos"><pre class="codigo"><code><span class="linea"><span class="kw">UPDATE</span> usuarios</span><span class="linea"><span class="kw">SET</span> email = <span class="str">'mora@correo.com'</span></span><span class="linea activa"><span class="kw">WHERE</span> id = <span class="num">2</span>;</span></code></pre>${usuarios([GENTE[0], ['2', 'Luis Mora', '<mark>mora@correo.com</mark>', 'inactivo'], GENTE[2]], (f, n) => (n === 1 ? 'cambio' : ''))}</div><p><b>1 fila cambiada.</b> El WHERE dice exactamente a quién: la persona con id 2.</p>`,
        sin: `<div class="dos"><pre class="codigo"><code><span class="linea"><span class="kw">UPDATE</span> usuarios</span><span class="linea"><span class="kw">SET</span> email = <span class="str">'mora@correo.com'</span>;</span></code></pre>${usuarios(GENTE.map(f => [f[0], f[1], '<mark class="mal">mora@correo.com</mark>', f[3]]), () => 'error')}</div><p><b>3 filas cambiadas.</b> Sin WHERE, ahora <b>toda</b> la tabla tiene el correo de Luis. ¡Un desastre!</p>`
    }, 'update', {
        p: 'Quieres cambiar solo el correo de Ana Vega, que tiene el id 3. ¿Qué línea no puede faltar?',
        ops: [['WHERE id = 3'], ['ORDER BY id', 'Ordenar no limita a quién le llega el cambio.'], ['SET id = 3', 'SET dice qué dato cambia, no a quién.']],
        bien: 'Correcto: así el cambio llega a una sola fila.'
    });

    /* La técnica del espejo */
    const pintarEspejo = (codigo, filas, marca) => caja => {
        $('[data-codigo]', caja).innerHTML = codigo;
        $('[data-tabla]', caja).innerHTML = filas ? tabla('resultado', COLS, filas, marca) : '<div class="vacio">Aquí aparece el resultado</div>';
    };
    pasos('espejo', [
        { nota: '<b>1. Ensaya con un SELECT.</b> ¿El WHERE elige a la persona correcta?  <b>LIKE \'Ana%\'</b> busca los nombres que empiezan por Ana, y salen <b>dos</b>: cambiarías las dos.', hacer: pintarEspejo(`<pre class="codigo"><code><span class="linea"><span class="kw">SELECT</span> * <span class="kw">FROM</span> usuarios</span><span class="linea activa"><span class="kw">WHERE</span> nombre LIKE <span class="str">'Ana%'</span>;</span></code></pre>`, [GENTE[0], GENTE[2]], () => 'error') },
        { nota: '<b>2. Corrige el filtro.</b> Usa la <b>llave primaria</b>, que es como la cédula: nunca se repite. Ahora sale solo Ana Vega.', hacer: pintarEspejo(`<pre class="codigo"><code><span class="linea"><span class="kw">SELECT</span> * <span class="kw">FROM</span> usuarios</span><span class="linea activa"><span class="kw">WHERE</span> id = <span class="num">3</span>;</span></code></pre>`, [GENTE[2]]) },
        { nota: '<b>3. Haz el cambio con el mismo WHERE.</b> Ya sabes a quién va a tocar.', hacer: pintarEspejo(`<pre class="codigo"><code><span class="linea"><span class="kw">UPDATE</span> usuarios</span><span class="linea"><span class="kw">SET</span> estado = <span class="str">'inactivo'</span></span><span class="linea activa"><span class="kw">WHERE</span> id = <span class="num">3</span>;</span></code></pre>`, [ ['3', 'Ana Vega', 'vega@correo.com', '<mark>inactivo</mark>']], () => 'cambio') }
    ], { inicio: 'Ana Vega quiere desactivar su cuenta. Antes de cambiar nada, mírate en el espejo. Pulsa <b>Paso</b>.', limpiar: pintarEspejo(`<pre class="codigo"><code><span class="linea"><span class="cm">-- ¿A quién voy a cambiar?</span></span></code></pre>`), descubre: 'espejo', pregunta: {
        p: 'Vas a ejecutar DELETE FROM usuarios WHERE id = 8; ¿Qué haces antes?',
        ops: [['Un SELECT con WHERE id = 8'], ['Un SELECT sin WHERE', 'Verías toda la tabla, no la fila que vas a borrar.'], ['Un DELETE sin WHERE, de prueba', 'Ese borraría todas las filas.']],
        bien: 'Correcto: ves justo la fila que vas a borrar.'
    } });

    /* DELETE y borrado lógico */
    explorar('delete', {
        fisico: `<div class="dos"><pre class="codigo"><code><span class="linea"><span class="kw">DELETE</span> <span class="kw">FROM</span> usuarios</span><span class="linea"><span class="kw">WHERE</span> id = <span class="num">2</span>;</span></code></pre>${usuarios(GENTE, (f, n) => (n === 1 ? 'fuera' : ''))}</div><p><b>Borrado físico.</b> La fila desaparece y no vuelve. Sirve para limpiar datos temporales.</p>`,
        sin: `<div class="dos"><pre class="codigo"><code><span class="linea"><span class="kw">DELETE</span> <span class="kw">FROM</span> usuarios;</span></code></pre>${usuarios(GENTE, () => 'fuera')}</div><p><b>Sin WHERE se borran todas las filas.</b> Es uno de los accidentes más graves en una empresa.</p>`,
        logico: `<div class="dos"><pre class="codigo"><code><span class="linea"><span class="kw">UPDATE</span> usuarios</span><span class="linea"><span class="kw">SET</span> estado = <span class="str">'inactivo'</span></span><span class="linea"><span class="kw">WHERE</span> id = <span class="num">3</span>;</span></code></pre>${usuarios([GENTE[0], GENTE[1], ['3', 'Ana Vega', 'vega@correo.com', '<mark>inactivo</mark>']], (f, n) => (n === 2 ? 'cambio' : ''))}</div><p><b>Borrado lógico.</b> La fila se queda, pero marcada como inactiva. La aplicación ya no la muestra y puedes recuperarla.</p>`
    }, 'delete', {
        p: '¿Cuál de estas sentencias hace un borrado lógico?',
        ops: [['UPDATE usuarios SET estado = \'inactivo\' WHERE id = 3;'], ['DELETE FROM usuarios WHERE id = 3;', 'Esa quita la fila de verdad: es un borrado físico.'], ['DELETE FROM usuarios;', 'Esa borra todas las filas.']],
        bien: 'Correcto: la fila se queda, marcada como inactiva.'
    });

    /* CRUD en una aplicación: cada botón ejecuta una sentencia */
    const IDEAS = ['Repasar SQL', 'Entregar el taller', 'Llamar a la abuela', 'Comprar cuaderno'];
    const SQL_APP = { c: `<pre class="codigo"><code><span class="linea"><span class="kw">INSERT</span> <span class="kw">INTO</span> tareas (texto, hecha)</span><span class="linea"><span class="kw">VALUES</span> (<span class="str">'TEXTO'</span>, <span class="kw">FALSE</span>);</span></code></pre>`, r: `<pre class="codigo"><code><span class="linea"><span class="kw">SELECT</span> id, texto, hecha</span><span class="linea"><span class="kw">FROM</span> tareas;</span></code></pre>`, u: `<pre class="codigo"><code><span class="linea"><span class="kw">UPDATE</span> tareas</span><span class="linea"><span class="kw">SET</span> hecha = <span class="kw">TRUE</span></span><span class="linea"><span class="kw">WHERE</span> id = NUMERO;</span></code></pre>`, d: `<pre class="codigo"><code><span class="linea"><span class="kw">DELETE</span> <span class="kw">FROM</span> tareas</span><span class="linea"><span class="kw">WHERE</span> id = NUMERO;</span></code></pre>` };
    let tareas = [], siguiente = 1, usadas = new Set();
    const pintarTareas = () => {
        $('[data-tareas]').innerHTML = tareas.length ? tareas.map(t => `<li class="${t.lista ? 'lista-ok' : ''}"><span>${t.id}. ${t.texto}</span>
            <button type="button" data-app="u" data-id="${t.id}" aria-label="Marcar como hecha: ${t.texto}" ${t.lista ? 'disabled' : ''}>${I('check')}</button>
            <button type="button" data-app="d" data-id="${t.id}" aria-label="Eliminar: ${t.texto}">${I('ban')}</button></li>`).join('') : '<li class="sin">No hay tareas</li>';
    };
    const mostrarSql = (letra, tarea, nota) => {
        $('[data-app-sql]').innerHTML = SQL_APP[letra].split('TEXTO').join(tarea ? tarea.texto : '').split('NUMERO').join(tarea ? tarea.id : '');
        $('[data-app-nota]').innerHTML = nota;
    };
    alInicio.push(() => {
        tareas = [{ id: 1, texto: 'Estudiar para el parcial', lista: false }, { id: 2, texto: 'Pasear al perro', lista: false }];
        siguiente = 3;
        pintarTareas();
        $('[data-app-nota]').innerHTML = 'Usa la aplicación: agrega, consulta, marca y elimina tareas.';
    });
    alPulsar.push(b => {
        const letra = b.dataset.app; if (!letra) return false;
        const t = tareas.find(x => x.id === +b.dataset.id);
        if (letra === 'c') {
            const nueva = { id: siguiente, texto: IDEAS[(siguiente - 3) % IDEAS.length], lista: false };
            siguiente++;
            tareas = [...tareas, nueva].slice(-4);
            mostrarSql('c', nueva, '<b>Create:</b> el botón «Agregar» insertó una fila.');
        }
        if (letra === 'r') mostrarSql('r', null, `<b>Read:</b> la lista se armó con ${tareas.length} ${tareas.length === 1 ? 'fila' : 'filas'}.`);
        if (letra === 'u') { t.lista = true; mostrarSql('u', t, '<b>Update:</b> cambió el estado de una sola fila, gracias a su id.'); }
        if (letra === 'd') { tareas = tareas.filter(x => x !== t); mostrarSql('d', t, '<b>Delete:</b> se eliminó una sola fila, gracias a su id.'); }
        pintarTareas();
        usadas.add(letra);
        $$('[data-letra]').forEach(x => x.classList.toggle('usada', usadas.has(x.dataset.letra)));
        if (usadas.size === 4) descubrir('app', $('[data-app="r"]'));
        return true;
    });

    /* =====================================================
       MISIONES
       ===================================================== */
    sopa('m1', {
        lado: 12,
        palabras: [
            ['INSERT', 'Agrega una fila nueva.'],
            ['SELECT', 'Consulta datos.'],
            ['UPDATE', 'Modifica datos que ya existen.'],
            ['DELETE', 'Elimina filas.'],
            ['WHERE', 'El filtro: dice a qué filas afecta.'],
            ['CRUD', 'Crear, leer, actualizar y eliminar, en siglas.'],
            ['TABLA', 'Donde se guardan las filas y las columnas.'],
            ['REGISTROS', 'Otra forma de llamar a las filas.']
        ],
        xp: 30, insignia: 'buscador',
        fin: '¡Sopa completa! Ya reconoces las palabras clave del DML.'
    });

    clasificar('m2', {
        zonas: {
            c: { nombre: 'Create', icono: 'plus', nota: 'crear' },
            r: { nombre: 'Read', icono: 'search', nota: 'leer' },
            u: { nombre: 'Update', icono: 'pencil', nota: 'actualizar' },
            d: { nombre: 'Delete', icono: 'ban', nota: 'eliminar' }
        },
        tarjetas: [
            { t: "INSERT INTO usuarios (nombre) VALUES ('Sara')", z: 'c', si: 'INSERT crea una fila nueva.' },
            { t: 'SELECT * FROM usuarios', z: 'r', si: 'SELECT solo lee: no cambia nada.' },
            { t: "UPDATE usuarios SET email = 'nuevo@correo.com' WHERE id = 5", z: 'u', si: 'UPDATE cambia una fila que ya existe.' },
            { t: 'DELETE FROM usuarios WHERE id = 5', z: 'd', si: 'DELETE elimina la fila.' },
            { t: 'Una persona llena el formulario de registro', z: 'c', si: 'Registrarse crea una fila en la tabla de usuarios.' },
            { t: 'La tienda muestra su catálogo de productos', z: 'r', si: 'Mostrar es leer datos que ya existen.' },
            { t: 'Alguien cambia su foto de perfil', z: 'u', si: 'La persona ya existía: solo cambia un dato.' },
            { t: "UPDATE pedidos SET estado = 'cancelado' WHERE id = 8", z: 'u', si: 'La fila sigue ahí, con otro estado. Es un borrado lógico.', no: 'Mira la sentencia: ¿la fila desaparece o solo cambia un dato?' }
        ],
        xp: 30, insignia: 'maestro-crud',
        pista: '¿Agrega algo nuevo, lo muestra, lo cambia o lo quita?',
        fin: '¡Perfecto! Ya ves el CRUD detrás de cualquier aplicación.'
    });

    /* =====================================================
       EVALUACIÓN
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Qué sentencia agrega nuevos registros?',
            opciones: ['SELECT', 'INSERT', 'DELETE', 'UPDATE'], correcta: 1,
            bien: 'Correcto: INSERT crea una fila nueva.',
            mal: 'Recuerda cómo entró Juan Pérez a la tabla.', objetivo: 'o1' },
        { pregunta: '¿Qué sentencia consulta datos?',
            opciones: ['SELECT', 'UPDATE', 'INSERT', 'DELETE'], correcta: 0,
            bien: 'Correcto: SELECT lee sin cambiar nada.',
            mal: 'Busca la única que no modifica la tabla.', objetivo: 'o1' },
        { pregunta: '¿Qué cláusula filtra registros?',
            opciones: ['ORDER BY', 'VALUES', 'WHERE', 'SET'], correcta: 2,
            bien: 'Correcto: deja pasar solo las filas que cumplen la condición.',
            mal: 'Es la palabra que, si se olvida, causa desastres.', objetivo: 'o2' },
        { pregunta: '¿Qué sentencia modifica registros existentes?',
            opciones: ['UPDATE', 'DELETE', 'SELECT', 'INSERT'], correcta: 0,
            bien: 'Correcto: UPDATE cambia datos de filas que ya están.',
            mal: 'Es la U de CRUD.', objetivo: 'o1' },
        { pregunta: '¿Qué operación elimina registros?',
            opciones: ['INSERT', 'DELETE', 'UPDATE', 'SELECT'], correcta: 1,
            bien: 'Correcto: DELETE quita las filas que elija el WHERE.',
            mal: 'Es la D de CRUD.', objetivo: 'o1' },
        { pregunta: 'La tabla usuarios tiene 500 filas. ¿Qué pasa si ejecutas UPDATE usuarios SET estado = \'inactivo\';?',
            opciones: ['Cambia solo el último usuario', 'Cambian los 500 usuarios', 'No cambia nada, porque falta el WHERE', 'Se eliminan los usuarios inactivos'], correcta: 1,
            bien: 'Correcto: sin WHERE, el cambio llega a todas las filas.',
            mal: 'Mira qué le falta a la sentencia y a cuántas filas afecta.', objetivo: 'o2' },
        { pregunta: 'En una app de domicilios de Montería, el cliente toca «Cambiar dirección» en su pedido. ¿Qué sentencia debe ejecutar la app?',
            opciones: ['INSERT de un pedido nuevo', 'SELECT de todos los pedidos', 'UPDATE del pedido, con WHERE y su id', 'DELETE del pedido'], correcta: 2,
            bien: 'Correcto: el pedido ya existe y solo cambia un dato.',
            mal: 'El pedido ya existe. ¿Hay que crearlo, leerlo, cambiarlo o quitarlo?', objetivo: 'o3' },
        { pregunta: 'Una tienda quiere «eliminar» cuentas, pero poder recuperarlas si el cliente vuelve. ¿Qué conviene hacer?',
            opciones: ['DELETE sin WHERE', 'DELETE con el id del cliente', 'Un borrado lógico: UPDATE del estado a inactivo', 'DROP TABLE clientes'], correcta: 2,
            bien: 'Correcto: la fila se queda, pero la aplicación deja de mostrarla.',
            mal: 'Si la fila desaparece, no se puede recuperar.', objetivo: 'o3' }
    ];

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.portada-grid > :last-child', slide), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: 'back.out(1.6)', delay: .2, clearProps: 'transform' }))
        },
        alClic: b => { alPulsar.some(f => f(b)); },
        alIniciar: () => alInicio.forEach(f => f()),
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Excelente! Ya puedes darle vida a los datos de una aplicación.' } }
    });
})();
