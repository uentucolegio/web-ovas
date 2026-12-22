/* =========================================================
   OVA Seguridad básica: validaciones e inyección SQL · Familia Laboratorio de código
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-base-de-datos-seguridad-v1',
        xpMax: 150,
        descubrimientos: ['puerta', 'preparada', 'validar', 'navegador', 'errores'],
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

    /* La puerta abierta: un formulario de ingreso que no se protege */
    const ingreso = (usuario, clave, consulta, ok, resultado, texto) => `<div class="dos">
            <div class="ingreso"><h3>${I('lock')} Iniciar sesión</h3><span class="rotulo">Usuario</span><div class="casilla">${usuario}</div><span class="rotulo">Contraseña</span><div class="casilla">${clave}</div><div class="resultado ${ok}">${resultado}</div></div>
            <div>${consulta}<p>${texto}</p></div>
        </div>`;
    explorar('puerta', {
        bien: ingreso('ana', 'luna2024', `<pre class="codigo"><code><span class="linea"><span class="kw">SELECT</span> * <span class="kw">FROM</span> usuarios</span><span class="linea"><span class="kw">WHERE</span> usuario = <span class="str">'ana'</span></span><span class="linea">  <span class="kw">AND</span> clave = <span class="str">'luna2024'</span>;</span></code></pre>`, 'bien', `${I('circle-check')} Bienvenida, Ana`, 'La consulta encuentra una fila con ese usuario y esa contraseña. Ana entra. <small>En un proyecto real, la contraseña nunca se guarda tal cual en la tabla.</small>'),
        mal: ingreso('ana', '12345', `<pre class="codigo"><code><span class="linea"><span class="kw">SELECT</span> * <span class="kw">FROM</span> usuarios</span><span class="linea"><span class="kw">WHERE</span> usuario = <span class="str">'ana'</span></span><span class="linea">  <span class="kw">AND</span> clave = <span class="str">'12345'</span>;</span></code></pre>`, 'mal', `${I('ban')} Datos incorrectos`, 'Ninguna fila cumple las dos condiciones. La puerta sigue cerrada.'),
        ataque: ingreso('ana', `<mark class="mal">' OR '1'='1</mark>`, `<pre class="codigo"><code><span class="linea"><span class="kw">SELECT</span> * <span class="kw">FROM</span> usuarios</span><span class="linea"><span class="kw">WHERE</span> usuario = <span class="str">'ana'</span></span><span class="linea activa">  <span class="kw">AND</span> clave = <span class="str">''</span> <span class="kw">OR</span> <span class="str">'1'</span>=<span class="str">'1'</span>;</span></code></pre>`, 'mal', `${I('triangle-alert')} Bienvenida, Ana`, '¡Entró <b>sin saber la contraseña</b>! Lo que escribió cambió la consulta.')
    }, 'puerta', {
        p: '¿Qué permitió entrar sin saber la contraseña?',
        ops: [['Lo que se escribió cambió la consulta'], ['La contraseña de Ana era muy corta', 'Nadie adivinó la contraseña: mira la última línea de la consulta.'], ['La base de datos estaba apagada', 'Sí respondió: encontró una fila y abrió la puerta.']],
        bien: 'Correcto: la condición quedó siempre verdadera.'
    });

    /* Por qué funciona */
    explorar('causa', {
        error: `<div class="dos ancha-izq"><pre class="codigo"><code><span class="linea"><span class="kw">const</span> sql =</span><span class="linea">  <span class="str">"SELECT * FROM usuarios WHERE clave = '"</span></span><span class="linea activa">  + claveEscrita + <span class="str">"'"</span>;</span></code></pre><div><h3>El programa pega textos</h3><p>Une su SQL con lo que escribió la persona. A eso se le llama <b>concatenar</b>, y es la causa del problema.</p></div></div>`,
        cierto: `<div class="dos ancha-izq"><pre class="codigo"><code><span class="linea"><span class="cm">-- Lo que recibe la base de datos</span></span><span class="linea"><span class="kw">SELECT</span> * <span class="kw">FROM</span> usuarios</span><span class="linea activa"><span class="kw">WHERE</span> clave = <span class="str">''</span> <span class="kw">OR</span> <span class="str">'1'</span>=<span class="str">'1'</span>;</span></code></pre><div><h3>Una condición que siempre se cumple</h3><p>La primera comilla <b>cierra</b> el texto. Lo demás ya no es un dato: es SQL. Y como 1 siempre es igual a 1, la consulta acepta a cualquiera.</p></div></div>`,
        otra: `<div class="dos ancha-izq"><pre class="codigo"><code><span class="linea"><span class="kw">SELECT</span> nombre <span class="kw">FROM</span> productos</span><span class="linea"><span class="kw">WHERE</span> id = <span class="num">10</span>;</span><span class="linea activa"><span class="kw">DROP</span> <span class="kw">TABLE</span> productos; <span class="cm">--</span></span></code></pre><div><h3>Una orden de más</h3><p>En un buscador, alguien escribe <b>10; DROP TABLE productos; --</b> y agrega una orden que borra la tabla. Los guiones anulan lo que siga.</p><p>Muchos drivers, como <b>mysql2</b>, bloquean varias órdenes seguidas, pero no confíes solo en eso.</p></div></div>`
    });

    /* Consultas preparadas */
    const pintarPreparada = (codigo, dato, resultado) => caja => {
        $('[data-codigo]', caja).innerHTML = codigo;
        $('[data-sobre]', caja).innerHTML = dato;
        $('[data-res]', caja).innerHTML = resultado;
    };
    const sobre = t => `<div class="sobre">${I('mail')} <span>Dato: <b>${t}</b></span></div>`;
    pasos('preparada', [
        { nota: '<b>1. Primero viaja la estructura.</b> El signo <b>?</b> es un marcador: guarda el puesto del dato. La base de datos ya sabe qué orden va a ejecutar.', hacer: pintarPreparada(`<pre class="codigo"><code><span class="linea"><span class="kw">const</span> sql =</span><span class="linea activa">  <span class="str">'SELECT * FROM usuarios WHERE usuario = ?'</span>;</span></code></pre>`, '', '') },
        { nota: '<b>2. Después viaja el dato, aparte.</b> Llega como en un sobre cerrado: se lee, pero no se ejecuta.', hacer: pintarPreparada(`<pre class="codigo"><code><span class="linea"><span class="kw">const</span> sql =</span><span class="linea">  <span class="str">'SELECT * FROM usuarios WHERE usuario = ?'</span>;</span><span class="linea"> </span><span class="linea activa"><span class="kw">await</span> db.execute(sql, [usuario]);</span></code></pre>`, sobre('ana'), `<div class="resultado bien">${I('circle-check')} 1 fila encontrada</div>`) },
        { nota: '<b>3. ¿Y si llega un ataque?</b> La base de datos busca a una persona que se llame, literalmente, así. No existe. <b>Puerta cerrada.</b>', hacer: pintarPreparada(`<pre class="codigo"><code><span class="linea"><span class="kw">const</span> sql =</span><span class="linea">  <span class="str">'SELECT * FROM usuarios WHERE usuario = ?'</span>;</span><span class="linea"> </span><span class="linea activa"><span class="kw">await</span> db.execute(sql, [usuario]);</span></code></pre>`, sobre(`' OR '1'='1`), `<div class="resultado bien">${I('shield-check')} 0 filas: el ataque no funcionó</div>`) }
    ], { inicio: 'La solución es enviar la orden y los datos <b>por separado</b>. Pulsa <b>Paso</b>.', limpiar: pintarPreparada(`<pre class="codigo"><code><span class="linea"><span class="cm">// ¿Cómo separar la orden del dato?</span></span></code></pre>`, '', ''), descubre: 'preparada', pregunta: {
        p: 'En una consulta preparada, el dato que llega es \' OR \'1\'=\'1. ¿Qué hace la base de datos?',
        ops: [['Lo busca como un texto cualquiera'], ['Lo ejecuta como parte de la orden', 'Eso pasa al pegar textos. Aquí el dato viaja aparte.'], ['Deja entrar a cualquiera', 'La condición no cambió: busca un usuario con ese nombre.']],
        bien: 'Correcto: el dato se lee, pero no se ejecuta.'
    } });

    /* Validar los datos */
    const filtro = filas => `<ul class="filtro">${filas.map(([t, ok]) => `<li class="${ok ? 'si' : 'no'}">${I(ok ? 'circle-check' : 'ban')} <code>${t}</code></li>`).join('')}</ul>`;
    explorar('validar', {
        tipo: `<div class="dos"><pre class="codigo"><code><span class="linea"><span class="kw">const</span> texto = String(req.body.precio ?? <span class="str">''</span>).trim();</span><span class="linea"><span class="kw">const</span> precio = Number(texto);</span><span class="linea"> </span><span class="linea activa"><span class="kw">if</span> (texto === <span class="str">''</span> || !Number.isFinite(precio)</span><span class="linea activa">    || precio &lt; <span class="num">0</span>) {</span><span class="linea">  <span class="kw">return</span> res.status(<span class="num">400</span>).json({</span><span class="linea">    error: <span class="str">'Precio no válido'</span></span><span class="linea">  });</span><span class="linea">}</span></code></pre>${filtro([ ['45000', true], ['gratis', false], ['(vacío)', false], ['-500', false]])}</div><h3>Tipo de dato</h3><p>Si esperas un precio, debe ser un <b>número</b>. Lo vacío se revisa aparte, porque <b>Number('')</b> da 0.</p>`,
        largo: `<div class="dos"><pre class="codigo"><code><span class="linea"><span class="kw">if</span> (usuario.length &gt; <span class="num">30</span>) {</span><span class="linea">  <span class="kw">return</span> res.status(<span class="num">400</span>).json({</span><span class="linea">    error: <span class="str">'Usuario muy largo'</span></span><span class="linea">  });</span><span class="linea">}</span></code></pre>${filtro([ ['ana_ruiz', true], ['aaaaaaaaaaaaa… (5.000 letras)', false]])}</div><h3>Longitud</h3><p>Un nombre de usuario no puede tener 5.000 caracteres. Pon un <b>límite</b>.</p>`,
        formato: `<div class="dos"><pre class="codigo"><code><span class="linea"><span class="kw">const</span> patron =</span><span class="linea activa">  /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;</span><span class="linea"> </span><span class="linea">patron.test(correo);</span></code></pre>${filtro([ ['ana@correo.com', true], ['ana.correo', false], ['@correo.com', false]])}</div><h3>Formato</h3><p>Una <b>expresión regular</b> (regex) es un patrón. Esta pide: texto, una arroba, texto, un punto y texto.</p>`
    }, 'validar', {
        p: '¿Qué revisión rechaza el correo ana.correo?',
        ops: [['Formato'], ['Longitud', 'Es un texto corto: no pasa del límite.'], ['Tipo', 'Sí es un texto, como se espera.']],
        bien: 'Correcto: le falta la arroba que pide el patrón.'
    });

    /* El navegador no basta */
    const pintarFiltro = (a, b, c) => caja => {
        $$('[data-estacion]', caja).forEach(x => { x.className = `estacion ${{ navegador: a, servidor: b, bd: c }[x.dataset.estacion]}`; });
    };
    pasos('navegador', [
        { nota: '<b>Uso normal.</b> Alguien escribe un precio de −500. El <b>navegador</b> le avisa del error y no envía nada.', hacer: pintarFiltro('activa', '', '') },
        { nota: '<b>El salto.</b> Otra persona no usa tu página: le envía el dato <b>directo al servidor</b> con un programa. La revisión del navegador nunca ocurrió.', hacer: pintarFiltro('saltada', 'peligro', '') },
        { nota: '<b>Sin revisión en el servidor</b>, el precio de −500 termina guardado en la base de datos.', hacer: pintarFiltro('saltada', 'peligro', 'peligro') },
        { nota: '<b>Con revisión en el servidor</b>, el dato se rechaza con un código <b>400</b>. Nadie puede saltarse esta revisión.', hacer: pintarFiltro('saltada', 'activa', '') }
    ], { inicio: 'Tu formulario revisa los datos en el navegador. ¿Es suficiente? Pulsa <b>Paso</b>.', limpiar: pintarFiltro('', '', ''), descubre: 'navegador', pregunta: {
        p: '¿Dónde debe estar la revisión que nadie puede saltarse?',
        ops: [['En el servidor'], ['En el navegador', 'Alguien puede enviar datos sin usar tu página.'], ['En el diseño del formulario', 'El formulario también se puede evitar con un programa.']],
        bien: 'Correcto: todos los datos pasan por ahí antes de guardarse.'
    } });

    /* Errores que hablan de más */
    explorar('errores', {
        mucho: `<pre class="codigo"><code><span class="linea"><span class="cm">// Respuesta: 500</span></span><span class="linea">{</span><span class="linea activa">  <span class="str">"error"</span>: <span class="str">"MySQL: Table 'tienda_db.users' doesn't exist"</span></span><span class="linea">}</span></code></pre><h3>Lo que ve cualquiera</h3><p>El mensaje original de la base de datos apareció en la pantalla.</p>`,
        atacante: `<h3>Lo que aprende quien quiere atacar</h3><ul class="lista"><li>Usas <b>MySQL</b>.</li><li>Tu base de datos se llama <b>tienda_db</b>.</li><li>El programa busca una tabla llamada <b>users</b>.</li></ul><p>Ya tiene un mapa para el próximo intento.</p>`,
        seguro: `<div class="dos ancha-izq"><pre class="codigo"><code><span class="linea"><span class="kw">try</span> {</span><span class="linea">  <span class="kw">await</span> pool.execute(sql, datos);</span><span class="linea">} <span class="kw">catch</span> (error) {</span><span class="linea activa">  console.error(error); <span class="cm">// registro privado</span></span><span class="linea">  res.status(<span class="num">500</span>).json({</span><span class="linea activa">    error: <span class="str">'Ocurrió un problema interno'</span></span><span class="linea">  });</span><span class="linea">}</span></code></pre><div><h3>Detalle adentro, calma afuera</h3><p>El error completo queda en un <b>registro privado</b> del servidor. La persona recibe un código <b>500</b> y un mensaje general.</p></div></div>`
    }, 'errores', {
        p: 'Algo falló. ¿Cuál mensaje es seguro para mostrar?',
        ops: [['Ocurrió un problema interno'], ['Table \'tienda_db.users\' doesn\'t exist', 'Revela el nombre de la base y de la tabla.'], ['Falló MySQL en 192.168.1.10', 'Revela el motor y la dirección del servidor.']],
        bien: 'Correcto: es general y el detalle queda en el registro privado.'
    });

    /* =====================================================
       MISIONES
       ===================================================== */
    sopa('m1', {
        lado: 12,
        palabras: [
            ['INJECTION', 'El ataque: «inyección», en inglés.'],
            ['PREPARED', 'La consulta que separa el SQL de los datos, en inglés.'],
            ['VALIDATE', 'Revisar un dato antes de usarlo, en inglés.'],
            ['PARAMETER', 'El dato que viaja aparte de la consulta, en inglés.'],
            ['REGEX', 'Expresión regular, en forma corta.'],
            ['QUERY', '«Consulta», en inglés.'],
            ['ESCAPE', 'Neutralizar las comillas y otros caracteres peligrosos.'],
            ['ATTACK', '«Ataque», en inglés.']
        ],
        xp: 30, insignia: 'buscador',
        fin: '¡Sopa completa! Ya conoces el vocabulario de la seguridad.'
    });

    clasificar('m2', {
        zonas: {
            ataque: { nombre: 'Inyección SQL', icono: 'triangle-alert', nota: 'el peligro' },
            preparada: { nombre: 'Consulta preparada', icono: 'lock', nota: 'datos aparte' },
            validar: { nombre: 'Validación', icono: 'list-checks', nota: 'revisar el dato' },
            errores: { nombre: 'Manejo de errores', icono: 'eye-off', nota: 'no revelar nada' }
        },
        tarjetas: [
            { t: 'Enviar el dato separado de la consulta, con marcadores (?)', z: 'preparada', si: 'Así el dato nunca se interpreta como una orden.' },
            { t: "Alguien escribe ' OR '1'='1 en un formulario", z: 'ataque', si: 'Busca cambiar la lógica de la consulta para entrar sin permiso.' },
            { t: 'Verificar que el precio sea un número', z: 'validar', si: 'Revisar el tipo de dato es el primer filtro.' },
            { t: 'Responder «ocurrió un problema interno» en vez de nombrar la tabla', z: 'errores', si: 'El mensaje general no da pistas sobre la base de datos.' },
            { t: 'db.execute("SELECT * FROM productos WHERE id = ?", [id])', z: 'preparada', si: 'El id viaja aparte, en los corchetes.' },
            { t: 'Comprobar con una regex que el correo tenga el formato correcto', z: 'validar', si: 'La regex revisa el formato exacto.' },
            { t: 'Pegar lo que escribió el usuario dentro de la consulta SQL', z: 'ataque', si: 'Concatenar es el descuido que abre la puerta.', no: 'Esto no protege: es lo que hace posible el ataque.' },
            { t: 'Guardar el detalle de la falla en un registro privado del servidor', z: 'errores', si: 'El equipo puede investigar y nadie más lo ve.' }
        ],
        xp: 30, insignia: 'guardian',
        pista: '¿Es el peligro, separa los datos, revisa el dato u oculta la falla?',
        fin: '¡Aplicación protegida! Reconoces el ataque y sus tres defensas.'
    });

    parejas('m3', {
        pares: [
            ['SQL Injection', 'Ataque que mete código malicioso en una consulta'],
            ['Prepared Statement', 'Consulta con marcadores (?) que separa SQL y datos'],
            ['Sanitización', 'Limpiar los caracteres peligrosos de una entrada'],
            ['Validación', 'Revisar tipo, longitud y formato antes de usar el dato'],
            ['OR 1=1', 'Condición siempre verdadera para saltarse el ingreso'],
            ['Regex', 'Patrón que revisa formatos, como el de un correo'],
            ['Error genérico', 'Mensaje general que oculta la causa real'],
            ['Código HTTP 500', 'Respuesta que indica un error interno del servidor']
        ],
        xp: 40, insignia: 'defensa-total',
        fin: '¡Ocho de ocho! Ya hablas el idioma de la seguridad web.'
    });

    /* =====================================================
       EVALUACIÓN
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Qué ocurre en un ataque de inyección SQL?',
            opciones: ['Se borra el disco duro del servidor', 'Se envía código malicioso que se ejecuta como una instrucción legítima', 'Se satura la red con peticiones falsas', 'Se cambian los colores de la página'], correcta: 1,
            bien: 'Correcto: el dato se convierte en una orden.',
            mal: 'Recuerda cómo cambió la consulta con el tercer intento.', objetivo: 'o1' },
        { pregunta: '¿Cuál es la causa técnica principal de la inyección SQL?',
            opciones: ['Usar contraseñas cortas', 'Cerrar mal la conexión', 'Concatenar variables directamente en la consulta SQL', 'No usar HTTPS'], correcta: 2,
            bien: 'Correcto: al pegar textos, el dato se mezcla con la orden.',
            mal: 'Piensa en el descuido del programa: pegar textos.', objetivo: 'o1' },
        { pregunta: 'Si alguien escribe \' OR \'1\'=\'1 en un inicio de sesión mal programado, ¿qué busca?',
            opciones: ['Cambiar su nombre de usuario', 'Entrar sin saber la contraseña', 'Borrar todas las tablas', 'Cifrar la base de datos'], correcta: 1,
            bien: 'Correcto: la condición siempre se cumple y lo deja pasar.',
            mal: 'Como 1 siempre es igual a 1, la consulta acepta a cualquiera.', objetivo: 'o1' },
        { pregunta: '¿Cuál es la técnica más sólida para evitar la inyección SQL?',
            opciones: ['Escribir el SQL en mayúsculas', 'Validar solo en el navegador', 'Ocultar el puerto de la base de datos', 'Usar consultas preparadas'], correcta: 3,
            bien: 'Correcto: los datos viajan aparte y nunca se ejecutan.',
            mal: 'Es la que envía la orden y los datos por separado.', objetivo: 'o1' },
        { pregunta: '¿Qué función cumple el signo ? en una consulta preparada?',
            opciones: ['Es un comentario para quien programa', 'Marca el puesto del dato, que no se ejecuta como código', 'Le hace una pregunta a la base de datos', 'Indica un error de escritura'], correcta: 1,
            bien: 'Correcto: es un marcador que guarda el puesto.',
            mal: 'Recuerda el sobre cerrado que viajó aparte.', objetivo: 'o1' },
        { pregunta: '¿Por qué no debemos confiar solo en las validaciones del navegador?',
            opciones: ['Porque se pueden saltar o manipular fácilmente', 'Porque son muy lentas', 'Porque el navegador no las entiende', 'Porque ocupan mucho espacio'], correcta: 0,
            bien: 'Correcto: por eso el servidor siempre revisa de nuevo.',
            mal: 'Alguien puede enviar datos sin usar tu página.', objetivo: 'o2' },
        { pregunta: '¿Qué herramienta se usa para validar el formato de un correo?',
            opciones: ['Una consulta SQL', 'Un pool de conexiones', 'Una expresión regular (regex)', 'Un archivo .env'], correcta: 2,
            bien: 'Correcto: es un patrón que el texto debe cumplir.',
            mal: 'Es el patrón que pide texto, arroba, texto, punto y texto.', objetivo: 'o2' },
        { pregunta: '¿Cómo debe responder el servidor ante un error interno de la base de datos?',
            opciones: ['Mostrando el error completo', 'Reiniciando el equipo', 'Con un mensaje general, sin detalles técnicos', 'Enviando el código SQL al cliente'], correcta: 2,
            bien: 'Correcto: el detalle queda en un registro privado.',
            mal: 'Detalle adentro, calma afuera.', objetivo: 'o3' },
        { pregunta: '¿Qué validación evita que un campo «precio» reciba letras?',
            opciones: ['De longitud', 'De tipo de dato', 'De formato de correo', 'De conexión'], correcta: 1,
            bien: 'Correcto: un precio debe ser un número.',
            mal: '¿Qué clase de dato es un precio?', objetivo: 'o2' },
        { pregunta: 'Una página muestra «Table \'tienda_db.users\' doesn\'t exist». ¿Cuál es el problema?',
            opciones: ['El mensaje está en inglés', 'Revela nombres internos que ayudan a un atacante', 'Debería mostrar también la contraseña', 'Ninguno: así se entiende mejor la falla'], correcta: 1,
            bien: 'Correcto: entrega un mapa de la base de datos.',
            mal: 'Ponte en el lugar de quien quiere atacar: ¿qué aprendiste?', objetivo: 'o3' }
    ];

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.portada-grid > :last-child', slide), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: 'back.out(1.6)', delay: .2, clearProps: 'transform' }))
        },
        alClic: b => { alPulsar.some(f => f(b)); },
        alIniciar: () => alInicio.forEach(f => f()),
        quiz: { preguntas: QUIZ, mezclarOpciones: true, mensajes: { alto: '¡Excelente! Tus aplicaciones van a ser mucho más seguras.' } }
    });
})();
