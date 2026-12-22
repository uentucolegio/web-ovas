/* =========================================================
   OVA Sentencias DDL (CREATE, ALTER, DROP) · Familia Laboratorio de código
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-base-de-datos-ddl-v1',
        xpMax: 160,
        descubrimientos: ['partes', 'tipos', 'restricciones', 'foranea', 'alter', 'drop'],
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

    /** Misión de unir parejas: toca un término y luego su definición. */
    function parejas(id, { pares, xp, insignia, fin }) {
        const caja = $(`[data-parejas="${id}"]`), hechas = new Set();
        let elegido = null;
        alInicio.push(() => {
            const defs = mezclar(pares.map((p, n) => n));
            caja.innerHTML = `<div class="par-col">${pares.map((p, n) => `<button type="button" class="par-termino" data-t="${n}" aria-pressed="false">${p[0]}</button>`).join('')}</div>
                <div class="par-col">${defs.map(n => `<button type="button" class="par-def" data-d="${n}">${pares[n][1]}</button>`).join('')}</div>`;
        });
        alPulsar.push(b => {
            if (!caja.contains(b)) return false;
            if (b.classList.contains('hecha')) return true;
            if (b.dataset.t !== undefined) {
                $$('.par-termino', caja).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
                elegido = b;
                return true;
            }
            if (!elegido) { retro(id, false, 'Toca primero un término de la izquierda.'); return true; }
            if (elegido.dataset.t === b.dataset.d) {
                hechas.add(b.dataset.d);
                [elegido, b].forEach(x => { x.classList.add('hecha'); x.insertAdjacentHTML('beforeend', `<span class="par-num">${I('check')} ${hechas.size}</span>`); });
                elegido.setAttribute('aria-pressed', 'false');
                elegido = null;
                if (hechas.size === pares.length) retro(id, true, completarMision(id, insignia, xp, b) ? fin : '¡Todas unidas! Ya habías completado esta misión.');
                else retro(id, true, `¡Bien! ${hechas.size} de ${pares.length} parejas.`);
            } else {
                gsap.fromTo(b, { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1, .3)' });
                retro(id, false, `Esa definición no es de «${elegido.textContent}». Intenta otra vez.`);
            }
            return true;
        });
    }

    /* =====================================================
       CONTENIDO
       ===================================================== */

    /* Partes de CREATE TABLE: cada botón resalta unas líneas */
    explorar('partes', {
        nombre: `<div class="dos ancha-izq"><pre class="codigo"><code><span class="linea"><span class="kw">CREATE</span> <span class="kw">TABLE</span> <span class="foco">usuarios</span> (</span><span class="linea">  id_usuario <span class="kw">INT</span> <span class="kw">AUTO_INCREMENT</span> <span class="kw">PRIMARY</span> <span class="kw">KEY</span>,</span><span class="linea">  nombre <span class="kw">VARCHAR</span>(<span class="num">100</span>) <span class="kw">NOT</span> <span class="kw">NULL</span>,</span><span class="linea">  email <span class="kw">VARCHAR</span>(<span class="num">150</span>) <span class="kw">NOT</span> <span class="kw">NULL</span> <span class="kw">UNIQUE</span>,</span><span class="linea">  fecha_registro <span class="kw">DATE</span> <span class="kw">NOT</span> <span class="kw">NULL</span></span><span class="linea">);</span></code></pre><div><h3>El nombre de la tabla</h3><p>Va después de <b>CREATE TABLE</b>. Debe decir qué guarda: aquí, usuarios.</p></div></div>`,
        columna: `<div class="dos ancha-izq"><pre class="codigo"><code><span class="linea"><span class="kw">CREATE</span> <span class="kw">TABLE</span> usuarios (</span><span class="linea">  <span class="foco">id_usuario</span> <span class="kw">INT</span> <span class="kw">AUTO_INCREMENT</span> <span class="kw">PRIMARY</span> <span class="kw">KEY</span>,</span><span class="linea">  <span class="foco">nombre</span> <span class="kw">VARCHAR</span>(<span class="num">100</span>) <span class="kw">NOT</span> <span class="kw">NULL</span>,</span><span class="linea">  <span class="foco">email</span> <span class="kw">VARCHAR</span>(<span class="num">150</span>) <span class="kw">NOT</span> <span class="kw">NULL</span> <span class="kw">UNIQUE</span>,</span><span class="linea">  <span class="foco">fecha_registro</span> <span class="kw">DATE</span> <span class="kw">NOT</span> <span class="kw">NULL</span></span><span class="linea">);</span></code></pre><div><h3>Las columnas</h3><p>Cada línea es una columna: un dato que se guardará de cada usuario. Se separan con comas.</p></div></div>`,
        tipo: `<div class="dos ancha-izq"><pre class="codigo"><code><span class="linea"><span class="kw">CREATE</span> <span class="kw">TABLE</span> usuarios (</span><span class="linea">  id_usuario <span class="foco"><span class="kw">INT</span></span> <span class="kw">AUTO_INCREMENT</span> <span class="kw">PRIMARY</span> <span class="kw">KEY</span>,</span><span class="linea">  nombre <span class="foco"><span class="kw">VARCHAR</span>(<span class="num">100</span>)</span> <span class="kw">NOT</span> <span class="kw">NULL</span>,</span><span class="linea">  email <span class="foco"><span class="kw">VARCHAR</span>(<span class="num">150</span>)</span> <span class="kw">NOT</span> <span class="kw">NULL</span> <span class="kw">UNIQUE</span>,</span><span class="linea">  fecha_registro <span class="foco"><span class="kw">DATE</span></span> <span class="kw">NOT</span> <span class="kw">NULL</span></span><span class="linea">);</span></code></pre><div><h3>El tipo de dato</h3><p>Dice qué se puede guardar: <b>INT</b> es un número entero y <b>VARCHAR(100)</b>, un texto de hasta 100 letras.</p></div></div>`,
        regla: `<div class="dos ancha-izq"><pre class="codigo"><code><span class="linea"><span class="kw">CREATE</span> <span class="kw">TABLE</span> usuarios (</span><span class="linea">  id_usuario <span class="kw">INT</span> <span class="kw">AUTO_INCREMENT</span> <span class="kw">PRIMARY</span> <span class="kw">KEY</span>,</span><span class="linea">  nombre <span class="kw">VARCHAR</span>(<span class="num">100</span>) <span class="foco"><span class="kw">NOT</span> <span class="kw">NULL</span></span>,</span><span class="linea">  email <span class="kw">VARCHAR</span>(<span class="num">150</span>) <span class="foco"><span class="kw">NOT</span> <span class="kw">NULL</span></span> <span class="foco"><span class="kw">UNIQUE</span></span>,</span><span class="linea">  fecha_registro <span class="kw">DATE</span> <span class="foco"><span class="kw">NOT</span> <span class="kw">NULL</span></span></span><span class="linea">);</span></code></pre><div><h3>Las restricciones</h3><p>Son las reglas de la columna. <b>NOT NULL</b> obliga a llenarla; <b>UNIQUE</b> impide que se repita.</p></div></div>`,
        llave: `<div class="dos ancha-izq"><pre class="codigo"><code><span class="linea"><span class="kw">CREATE</span> <span class="kw">TABLE</span> usuarios (</span><span class="linea">  id_usuario <span class="kw">INT</span> <span class="foco"><span class="kw">AUTO_INCREMENT</span> <span class="kw">PRIMARY</span> <span class="kw">KEY</span></span>,</span><span class="linea">  nombre <span class="kw">VARCHAR</span>(<span class="num">100</span>) <span class="kw">NOT</span> <span class="kw">NULL</span>,</span><span class="linea">  email <span class="kw">VARCHAR</span>(<span class="num">150</span>) <span class="kw">NOT</span> <span class="kw">NULL</span> <span class="kw">UNIQUE</span>,</span><span class="linea">  fecha_registro <span class="kw">DATE</span> <span class="kw">NOT</span> <span class="kw">NULL</span></span><span class="linea">);</span></code></pre><div><h3>La llave primaria</h3><p><b>PRIMARY KEY</b> identifica cada fila. Con <b>AUTO_INCREMENT</b>, el número se genera solo: 1, 2, 3…</p></div></div>`
    }, 'partes', {
        p: '¿Qué parte impide que dos usuarios tengan el mismo correo?',
        ops: [['UNIQUE'], ['NOT NULL', 'Obliga a llenar la columna, pero dos personas podrían escribir el mismo correo.'], ['VARCHAR(150)', 'Solo dice que es un texto de hasta 150 letras.']],
        bien: 'Correcto: UNIQUE rechaza un correo que ya está en la tabla.'
    });

    /* Tipos de datos: qué acepta y qué rechaza cada uno */
    const tipo = (nombre, texto, si, no) => `<div class="dos"><div><h3 class="mono">${nombre}</h3><p>${texto}</p></div>
        <div class="consola">${si.map(v => `<div class="ok">${v}  → se guarda</div>`).join('')}${no.map(v => `<div class="mal">${v}  → error</div>`).join('')}</div></div>`;
    explorar('tipos', {
        int: tipo('INT', 'Números enteros, sin decimales. Sirve para edades, cantidades e identificadores.', ['25', '-5'], ["'veinte'"]),
        varchar: tipo('VARCHAR(50)', 'Textos cortos. El número es la longitud máxima. Sirve para nombres, títulos y correos.', ["'Laura Gómez'"], ['un texto de 80 letras']),
        text: tipo('TEXT', 'Textos largos. Sirve para comentarios o para el cuerpo de un artículo.', ["'Me gustó mucho el curso porque…'"], []),
        date: tipo('DATE', 'Fechas, en el orden año-mes-día.', ["'2026-01-30'"], ["'30 de enero'"]),
        decimal: tipo('DECIMAL(10,2)', 'Números con decimales: 10 cifras en total y 2 después del punto. Sirve para precios.', ['15000.50'], ["'quince mil'"]),
        boolean: tipo('BOOLEAN', 'Solo dos valores: verdadero o falso. Sirve para saber si algo está activo. En MySQL se guarda como un número: 1 es verdadero y 0 es falso.', ['TRUE', 'FALSE'], ["'tal vez'"])
    }, 'tipos', {
        p: 'Quieres guardar el día de nacimiento de cada cliente. ¿Qué tipo eliges?',
        ops: [['DATE'], ['VARCHAR(50)', 'Aceptaría cualquier texto, como «30 de enero».'], ['INT', 'Un número entero no separa el año, el mes y el día.']],
        bien: 'Correcto: DATE solo acepta fechas, en el orden año-mes-día.'
    });

    /* Restricciones: intentar guardar datos que rompen las reglas */
    const USUARIOS = [ ['1', 'Laura', 'laura@correo.com', '17']];
    const intento = (codigo, filas, clase, mensaje) => `<div class="dos">${codigo}<div>${tabla('usuarios', ['id', 'nombre', 'email', 'edad'], filas, (f, n) => (n === 1 ? 'cambio' : ''))}<div class="consola chica"><div class="${clase}">${mensaje}</div></div></div></div>`;
    explorar('reglas', {
        tabla: `<div class="dos ancha-izq"><pre class="codigo"><code><span class="linea"><span class="kw">CREATE</span> <span class="kw">TABLE</span> usuarios (</span><span class="linea">  id <span class="kw">INT</span> <span class="kw">AUTO_INCREMENT</span> <span class="kw">PRIMARY</span> <span class="kw">KEY</span>,</span><span class="linea">  nombre <span class="kw">VARCHAR</span>(<span class="num">100</span>) <span class="kw">NOT</span> <span class="kw">NULL</span>,</span><span class="linea">  email <span class="kw">VARCHAR</span>(<span class="num">150</span>) <span class="kw">UNIQUE</span>,</span><span class="linea activa">  edad <span class="kw">INT</span> <span class="kw">CHECK</span> (edad &gt;= <span class="num">14</span>)</span><span class="linea">);</span></code></pre><div><h3>Cada regla va en su columna</h3><p><b>CHECK</b> lleva entre paréntesis la condición que se debe cumplir: aquí, que la edad sea 14 o más.</p><p>MySQL la revisa desde la versión 8.0.16.</p></div></div>`,
        nulo: intento(`<pre class="codigo"><code><span class="linea"><span class="kw">INSERT</span> <span class="kw">INTO</span> usuarios</span><span class="linea">  (nombre, email, edad)</span><span class="linea"><span class="kw">VALUES</span></span><span class="linea">  (<span class="kw">NULL</span>, <span class="str">'samuel@correo.com'</span>, <span class="num">16</span>);</span></code></pre>`, USUARIOS, 'mal', 'Error: la columna nombre no puede quedar vacía.'),
        repetido: intento(`<pre class="codigo"><code><span class="linea"><span class="kw">INSERT</span> <span class="kw">INTO</span> usuarios</span><span class="linea">  (nombre, email, edad)</span><span class="linea"><span class="kw">VALUES</span></span><span class="linea">  (<span class="str">'Samuel'</span>, <span class="str">'laura@correo.com'</span>, <span class="num">16</span>);</span></code></pre>`, USUARIOS, 'mal', 'Error: laura@correo.com ya existe en la tabla.'),
        edad: intento(`<pre class="codigo"><code><span class="linea"><span class="kw">INSERT</span> <span class="kw">INTO</span> usuarios</span><span class="linea">  (nombre, email, edad)</span><span class="linea"><span class="kw">VALUES</span></span><span class="linea">  (<span class="str">'Samuel'</span>, <span class="str">'samuel@correo.com'</span>, <span class="num">5</span>);</span></code></pre>`, USUARIOS, 'mal', 'Error: la edad no cumple la regla edad >= 14.'),
        bien: intento(`<pre class="codigo"><code><span class="linea"><span class="kw">INSERT</span> <span class="kw">INTO</span> usuarios</span><span class="linea">  (nombre, email, edad)</span><span class="linea"><span class="kw">VALUES</span></span><span class="linea">  (<span class="str">'Samuel'</span>, <span class="str">'samuel@correo.com'</span>, <span class="num">16</span>);</span></code></pre>`, [...USUARIOS, ['2', 'Samuel', 'samuel@correo.com', '16']], 'ok', '1 fila guardada.')
    }, 'restricciones', {
        p: 'La regla es «la edad mínima es 14». ¿Cómo se escribe al crear la tabla?',
        ops: [['edad INT CHECK (edad >= 14)'], ['edad INT NOT NULL', 'Obliga a escribir una edad, pero acepta 5.'], ['edad INT UNIQUE', 'Impide repetir la edad, pero acepta 5.']],
        bien: 'Correcto: CHECK revisa la condición y rechaza la edad 5.'
    });

    /* Llave foránea: los pedidos solo aceptan clientes que existen */
    const CLIENTES = [ ['1', 'Marta', 'Montería'], ['2', 'Iván', 'Lorica']];
    const pintarLlave = (pedidos, marca = () => '', cliente = -1) => caja => {
        $('[data-tablas]', caja).innerHTML = tabla('clientes', ['id_cliente', 'nombre', 'ciudad'], CLIENTES, (f, n) => (n === cliente ? 'cambio' : '')) + tabla('pedidos', ['id_pedido', 'total', 'id_cliente'], pedidos, marca);
    };
    pasos('foranea', [
        { nota: 'El pedido 10 tiene <b>id_cliente = 2</b>. Esa columna es la <b>llave foránea</b>: apunta a la fila de Iván.', hacer: pintarLlave([ ['10', '35000', '2']], () => 'cambio', 1) },
        { nota: 'Llega un pedido para el cliente 1. Marta existe, así que <b>se guarda</b>.', hacer: pintarLlave([ ['10', '35000', '2'], ['11', '12000', '1']], (f, n) => (n === 1 ? 'cambio' : ''), 0) },
        { nota: 'Llega un pedido para el cliente <b>99</b>. Nadie tiene ese número: la base de datos lo <b>rechaza</b> y evita un pedido sin dueño.', hacer: pintarLlave([ ['10', '35000', '2'], ['11', '12000', '1'], ['12', '8000', '99']], (f, n) => (n === 2 ? 'error' : '')) }
    ], { inicio: 'Una tienda de Montería tiene dos tablas: una de clientes y otra de pedidos. Pulsa <b>Paso</b>.', limpiar: pintarLlave([ ['10', '35000', '2']]), descubre: 'foranea', pregunta: {
        p: 'Llega un pedido con id_cliente = 7 y ese cliente no existe. ¿Qué pasa?',
        ops: [['La base de datos lo rechaza'], ['Se crea el cliente 7', 'La llave foránea no crea clientes: solo revisa que existan.'], ['Se guarda sin dueño', 'Eso es justo lo que evita la llave foránea.']],
        bien: 'Correcto: la llave foránea solo acepta clientes que existen.'
    } });

    /* ALTER: cada cambio y cómo queda la tabla */
    const cambio = (codigo, columnas, fila, texto) => `<div class="dos">${codigo}${tabla('usuarios', columnas, [fila])}</div><p>${texto}</p>`;
    explorar('alter', {
        add: cambio(`<pre class="codigo"><code><span class="linea"><span class="kw">ALTER</span> <span class="kw">TABLE</span> usuarios</span><span class="linea"><span class="kw">ADD</span> telefono <span class="kw">VARCHAR</span>(<span class="num">20</span>);</span></code></pre>`, ['id_usuario', 'nombre', '<mark>telefono</mark>'], ['1', 'Laura', 'NULL'], '<b>Añadir.</b> Aparece una columna nueva. Las filas que ya existían quedan con ese dato vacío.'),
        modify: cambio(`<pre class="codigo"><code><span class="linea"><span class="kw">ALTER</span> <span class="kw">TABLE</span> usuarios</span><span class="linea"><span class="kw">MODIFY</span> <span class="kw">COLUMN</span> nombre</span><span class="linea">  <span class="kw">VARCHAR</span>(<span class="num">150</span>) <span class="kw">NOT</span> <span class="kw">NULL</span>;</span></code></pre>`, ['id_usuario', '<mark>nombre</mark>', 'telefono'], ['1', 'Laura', 'NULL'], '<b>Modificar.</b> El nombre ahora acepta hasta 150 letras. Los datos guardados no cambian.'),
        change: cambio(`<pre class="codigo"><code><span class="linea"><span class="kw">ALTER</span> <span class="kw">TABLE</span> usuarios</span><span class="linea">CHANGE <span class="kw">COLUMN</span> telefono celular</span><span class="linea">  <span class="kw">VARCHAR</span>(<span class="num">20</span>);</span></code></pre>`, ['id_usuario', 'nombre', '<mark>celular</mark>'], ['1', 'Laura', 'NULL'], '<b>Renombrar.</b> La columna cambia de nombre. En MySQL se escribe también su tipo de dato.'),
        drop: cambio(`<pre class="codigo"><code><span class="linea"><span class="kw">ALTER</span> <span class="kw">TABLE</span> usuarios</span><span class="linea"><span class="kw">DROP</span> <span class="kw">COLUMN</span> celular;</span></code></pre>`, ['id_usuario', 'nombre'], ['1', 'Laura'], '<b>Eliminar.</b> Se va la columna con todos los datos que tenía.')
    }, 'alter', {
        p: 'La columna nombre se quedó corta: ahora necesitas 200 letras. ¿Qué usas?',
        ops: [['ALTER TABLE … MODIFY'], ['ALTER TABLE … ADD', 'ADD crea otra columna; la de antes sigue igual de corta.'], ['DROP TABLE', 'Borrarías la tabla con todos sus datos.']],
        bien: 'Correcto: MODIFY cambia el tipo de una columna que ya existe.'
    });

    /* DROP y TRUNCATE: qué queda después */
    explorar('drop', {
        antes: `<div class="dos"><pre class="codigo"><code><span class="linea"><span class="kw">SELECT</span> * <span class="kw">FROM</span> productos;</span></code></pre>${tabla('productos', ['id', 'nombre', 'precio'], [ ['1', 'Cuaderno', '5000'], ['2', 'Lápiz', '1200']])}</div><p>Así está la tabla: tiene <b>estructura</b> (las columnas) y <b>datos</b> (las filas).</p>`,
        truncate: `<div class="dos"><pre class="codigo"><code><span class="linea"><span class="kw">TRUNCATE</span> <span class="kw">TABLE</span> productos;</span></code></pre>${tabla('productos', ['id', 'nombre', 'precio'], [ ['—', '—', '—']])}</div><p><b>Vacía la tabla.</b> Se van todas las filas, pero las columnas quedan listas para usarse otra vez.</p>`,
        drop: `<div class="dos"><pre class="codigo"><code><span class="linea"><span class="kw">DROP</span> <span class="kw">TABLE</span> productos;</span></code></pre><div class="vacio">La tabla productos ya no existe</div></div><p><b>Elimina la tabla.</b> Se van los datos y también la estructura.</p>`,
        base: `<div class="dos"><pre class="codigo"><code><span class="linea"><span class="kw">DROP</span> <span class="kw">DATABASE</span> tienda;</span></code></pre><div class="vacio">La base de datos ya no existe</div></div><p><b>Elimina la base de datos completa</b>, con todas sus tablas.</p>`
    }, 'drop', {
        p: 'Quieres borrar todos los productos, pero conservar las columnas. ¿Qué usas?',
        ops: [['TRUNCATE TABLE'], ['DROP TABLE', 'También desaparecen las columnas.'], ['DROP DATABASE', 'Se va la base completa, con todas sus tablas.']],
        bien: 'Correcto: la tabla queda vacía y lista para usarse otra vez.'
    });

    /* =====================================================
       MISIONES
       ===================================================== */
    sopa('m1', {
        lado: 12,
        palabras: [
            ['CREATE', 'Construye una tabla nueva.'],
            ['ALTER', 'Modifica una tabla que ya existe.'],
            ['DROP', 'Elimina una tabla por completo.'],
            ['TABLE', '«Tabla», en inglés.'],
            ['COLUMN', 'Cada campo de una tabla, en inglés.'],
            ['PRIMARY', 'La llave que identifica cada fila: … KEY.'],
            ['FOREIGN', 'La llave que apunta a otra tabla: … KEY.'],
            ['INDEX', '«Índice», en inglés: acelera las búsquedas.']
        ],
        xp: 30, insignia: 'buscador',
        fin: '¡Vocabulario completo! Con estas palabras se escribe casi todo el DDL.'
    });

    clasificar('m2', {
        zonas: {
            create: { nombre: 'CREATE', icono: 'hammer', nota: 'crea algo nuevo' },
            alter: { nombre: 'ALTER', icono: 'wrench', nota: 'cambia algo que ya existe' },
            drop: { nombre: 'DROP', icono: 'ban', nota: 'elimina para siempre' }
        },
        tarjetas: [
            { t: '… TABLE usuarios (id INT, nombre VARCHAR(50))', z: 'create', si: 'Describe las columnas de una tabla nueva.' },
            { t: '… TABLE clientes ADD telefono VARCHAR(15)', z: 'alter', si: 'ADD agrega una columna a una tabla que ya existe.' },
            { t: '… DATABASE sistema_ventas, que ya no se usa', z: 'drop', si: 'Elimina la base de datos completa.' },
            { t: '… INDEX idx_nombre ON empleados(nombre)', z: 'create', si: 'Crea un índice para buscar más rápido por nombre.' },
            { t: '… TABLE productos MODIFY COLUMN precio DECIMAL(10,2)', z: 'alter', si: 'MODIFY cambia el tipo de una columna.' },
            { t: '… TABLE temp_logs, una tabla temporal que sobra', z: 'drop', si: 'Elimina la tabla con todo y estructura.' },
            { t: '… VIEW vista_activos AS SELECT * FROM usuarios WHERE activo = 1', z: 'create', si: 'Crea una vista: una consulta guardada.' },
            { t: '… TABLE pedidos DROP COLUMN observaciones', z: 'alter', si: 'La tabla sigue existiendo: solo pierde una columna.', no: 'Cuidado: la tabla no desaparece. Solo cambia una de sus columnas.' }
        ],
        xp: 30, insignia: 'clasificador',
        pista: '¿Crea algo, cambia algo que ya existía o lo elimina por completo?',
        fin: '¡Todo en su lugar! Ya reconoces qué hace cada sentencia.'
    });

    parejas('m3', {
        pares: [
            ['CREATE', 'Crea nuevas tablas, índices o vistas'],
            ['ALTER', 'Modifica la estructura de objetos existentes'],
            ['DROP', 'Elimina objetos de forma permanente'],
            ['PRIMARY KEY', 'Identifica cada fila: no es nula y no se repite'],
            ['NOT NULL', 'Impide dejar un valor vacío'],
            ['FOREIGN KEY', 'Establece la relación entre dos tablas'],
            ['AUTO_INCREMENT', 'Genera números en orden, sin escribirlos'],
            ['VARCHAR', 'Guarda texto de longitud variable']
        ],
        xp: 40, insignia: 'construye-tablas',
        fin: '¡Ocho de ocho! Ya hablas el idioma de quien construye bases de datos.'
    });

    /* =====================================================
       EVALUACIÓN
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Cuál es la función principal del Lenguaje de Definición de Datos (DDL)?',
            opciones: ['Manipular los datos almacenados en las tablas', 'Definir, gestionar y modificar la estructura de los objetos de una base de datos', 'Controlar los permisos de los usuarios', 'Optimizar consultas SQL'], correcta: 1,
            bien: 'Correcto: el DDL construye el armario; no guarda la ropa.',
            mal: 'Piensa en el armario: ¿el DDL trata de los cajones o de lo que va adentro?', objetivo: 'o1' },
        { pregunta: 'En la tabla pedidos está FOREIGN KEY (id_cliente) REFERENCES clientes(id_cliente). ¿Qué consigue?',
            opciones: ['Que id_cliente se genere automáticamente', 'Que cada pedido pertenezca a un cliente que existe', 'Que no se repita ningún pedido', 'Que se borren los clientes sin pedidos'], correcta: 1,
            bien: 'Correcto: si el cliente no existe, el pedido se rechaza.',
            mal: 'Recuerda qué pasó con el pedido del cliente 99.', objetivo: 'o2' },
        { pregunta: '¿Qué restricción garantiza que una columna no pueda tener valores nulos?',
            opciones: ['UNIQUE', 'DEFAULT', 'NOT NULL', 'CHECK'], correcta: 2,
            bien: 'Correcto: obliga a llenar la columna.',
            mal: 'NULL significa «vacío». Busca la que lo prohíbe.', objetivo: 'o3' },
        { pregunta: '¿Qué hace la sentencia DROP TABLE productos;?',
            opciones: ['Elimina solo los datos de la tabla, manteniendo su estructura', 'Elimina la tabla y su estructura permanentemente', 'Elimina una columna específica', 'Cambia el nombre de la tabla'], correcta: 1,
            bien: 'Correcto: desaparecen los datos y también la tabla.',
            mal: 'Es quitar el armario completo, no solo vaciarlo.', objetivo: 'o1' },
        { pregunta: '¿Qué sentencia usarías para añadir una nueva columna ciudad a una tabla clientes?',
            opciones: ['CREATE COLUMN ciudad IN clientes;', 'ADD COLUMN ciudad TO clientes;', 'ALTER TABLE clientes ADD ciudad VARCHAR(100);', 'MODIFY TABLE clientes ADD ciudad;'], correcta: 2,
            bien: 'Correcto: la tabla ya existe, así que se modifica con ALTER TABLE.',
            mal: 'La tabla ya existe. ¿Qué palabra sirve para cambiarla?', objetivo: 'o1' },
        { pregunta: '¿Cuál es la diferencia entre DROP TABLE y TRUNCATE TABLE?',
            opciones: ['DROP elimina solo datos; TRUNCATE elimina la estructura', 'DROP elimina la tabla y su estructura; TRUNCATE vacía los datos pero mantiene la estructura', 'Son sinónimos', 'TRUNCATE elimina una fila y DROP las elimina todas'], correcta: 1,
            bien: 'Correcto: TRUNCATE deja la tabla vacía y lista para usarse.',
            mal: 'Recuerda cuál de las dos dejó las columnas en su lugar.', objetivo: 'o1' },
        { pregunta: 'En una definición de tabla, id_usuario INT AUTO_INCREMENT PRIMARY KEY significa:',
            opciones: ['La columna acepta valores nulos', 'El valor se genera automáticamente y es la clave primaria', 'Solo permite números negativos', 'Es una clave foránea'], correcta: 1,
            bien: 'Correcto: se numera sola e identifica cada fila.',
            mal: 'Traduce por partes: auto, incremento y llave primaria.', objetivo: 'o2' },
        { pregunta: '¿Qué tipo de dato utilizarías para almacenar un precio con dos decimales?',
            opciones: ['INT', 'VARCHAR', 'DECIMAL(10,2)', 'DATE'], correcta: 2,
            bien: 'Correcto: el 2 indica cuántas cifras van después del punto.',
            mal: 'Busca el tipo que deja escribir cifras después del punto.', objetivo: 'o1' },
        { pregunta: '¿Qué restricción usarías para asegurar que ningún correo electrónico se repita en la tabla?',
            opciones: ['NOT NULL', 'CHECK', 'FOREIGN KEY', 'UNIQUE'], correcta: 3,
            bien: 'Correcto: si el correo ya existe, la base de datos lo rechaza.',
            mal: 'Piensa en la palabra inglesa para «único».', objetivo: 'o3' },
        { pregunta: 'Vas a ejecutar DROP o TRUNCATE en la base de datos real. ¿Por qué hay que tener cuidado?',
            opciones: ['Porque son lentas y afectan el rendimiento', 'Porque solo funcionan de noche', 'Porque son irreversibles sin un respaldo (backup)', 'Porque cambian los permisos de los usuarios'], correcta: 2,
            bien: 'Correcto: sin respaldo, los datos no vuelven.',
            mal: 'Recuerda la conversación con la compañera de equipo.', objetivo: 'o1' }
    ];

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.portada-grid > :last-child', slide), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: 'back.out(1.6)', delay: .2, clearProps: 'transform' }))
        },
        alClic: b => { alPulsar.some(f => f(b)); },
        alIniciar: () => alInicio.forEach(f => f()),
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Excelente! Ya puedes construir y cambiar las tablas de una aplicación.' } }
    });
})();
