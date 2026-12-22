/* =========================================================
   OVA Conceptos básicos de bases de datos y SGBD · Familia Laboratorio de código
   (Base de Datos, unidad 1). Migrado del formato anterior.
   El motor común (comun/motor.js) se encarga de la navegación, el
   modo celular, el progreso, las insignias, las misiones por casos
   y la evaluación. Aquí va solo lo propio de este OVA.
   Ejemplo completo de la familia: piloto/bucles-iterativos/
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-conceptos-basicos-bases-datos-sgbd-v1', // única por OVA: guarda el progreso del estudiante
        xpMax: 150,                                // 3 misiones (30 + 40 + 30) + 5 descubrimientos × 10
        descubrimientos: ['informacion', 'autenticacion', 'problemas', 'sgbd', 'arquitectura'],
        iconoDescubrimientos: 'search',
        colores: ['#22c55e', '#fbbf24', '#16a34a', '#f59e0b', '#86efac']
    });
    const { MOVIMIENTO, $, $$, I, normalizar, descubrir, completarMision, retro, registrar, estado } = ova;

    // Escribe una línea en una consola y baja hasta el final
    function escribir(consola, html, clase = '') {
        const d = document.createElement('div');
        if (clase) d.className = clase;
        d.innerHTML = html;
        consola.appendChild(d);
        consola.scrollTop = consola.scrollHeight;
        if (MOVIMIENTO) gsap.fromTo(d, { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: .3 });
    }

    /* =====================================================
       3.1 DATO E INFORMACIÓN: los datos sueltos forman un mensaje
       ===================================================== */
    const FRASE = ['El usuario ', 'nombre', ' tiene ', 'edad', ' años y está ', 'estado', '.'];
    // Mueve los datos a su nueva caja y los anima desde donde estaban (FLIP)
    function moverDatos(destino, armar) {
        const chips = $$('.armar .dato');
        const antes = new Map(chips.map(c => [c, c.getBoundingClientRect()]));
        const porClave = Object.fromEntries(chips.map(c => [c.dataset.k, c]));
        if (armar) {
            destino.innerHTML = '';
            FRASE.forEach(p => destino.append(porClave[p] || Object.assign(document.createElement('span'), { className: 'conector', textContent: p })));
            $('[data-datos]').innerHTML = '<em class="armar-vacio">Los datos ya forman un mensaje</em>';
        } else {
            destino.innerHTML = '';
            chips.forEach(c => destino.appendChild(c));
            $('[data-info]').innerHTML = '<em class="armar-vacio">Aquí aparecerá el mensaje</em>';
        }
        if (!MOVIMIENTO) return;
        // Reveal escala la lámina: las distancias medidas en pantalla se pasan a la escala de la lámina
        const escala = (!ova.MOVIL && window.Reveal && Reveal.getScale) ? Reveal.getScale() || 1 : 1;
        chips.forEach(c => {
            const a = antes.get(c), b = c.getBoundingClientRect();
            registrar(gsap.from(c, { x: (a.left - b.left) / escala, y: (a.top - b.top) / escala, duration: .7, ease: 'power3.inOut' }));
        });
        registrar(gsap.from($$('.conector, .armar-vacio', destino.closest('.armar')), { opacity: 0, duration: .4, delay: .6 }));
    }
    function organizar(boton) {
        if ($('[data-info] .dato')) return;
        moverDatos($('[data-info]'), true);
        boton.hidden = true; $('[data-accion="desordenar"]').hidden = false;
        descubrir('informacion', boton);
    }
    function desordenar(boton) {
        moverDatos($('[data-datos]'), false);
        boton.hidden = true; $('[data-accion="organizar"]').hidden = false;
    }

    /* =====================================================
       3.3 INICIAR SESIÓN: la autenticación paso a paso
       ===================================================== */
    const NOTAS_DANIEL = { 'Matemáticas': '4.5', 'Inglés': '4.0', 'Base de Datos': '4.2' };
    const linea = (html, clase = '') => ({ html, clase });
    let entrando = false;
    function entrar(boton) {
        if (entrando) return;
        const consola = $('[data-login-consola]');
        const usuario = normalizar($('[data-login="usuario"]').value);
        const clave = $('[data-login="clave"]').value.trim();
        consola.innerHTML = '';
        entrando = true;
        const ok = usuario === 'daniel' && clave === '1234';
        const seguro = usuario.replace(/[<>&"]/g, '');
        const pasos = [
            linea(`<span class="kw">&gt;</span> El formulario envía: usuario = <span class="str">"${seguro || '(vacío)'}"</span>`),
            linea('<span class="kw">&gt;</span> El SGBD busca ese usuario y compara la contraseña…'),
            ok ? linea('  Usuario y contraseña correctos: es Daniel.', 'ok') : linea('  Usuario o contraseña incorrectos. Acceso denegado.', 'mal')
        ];
        if (ok) {
            pasos.push(linea('<span class="kw">&gt;</span> Mostrando solo las notas de Daniel:'));
            Object.entries(NOTAS_DANIEL).forEach(([m, n]) => pasos.push(linea(`  ${m.padEnd(14, ' ')} ${n}`)));
        } else pasos.push(linea('<span class="cm">  Nadie ve las notas de Daniel sin su contraseña.</span>'));
        pasos.forEach(({ html, clase }, k) => setTimeout(() => {
            escribir(consola, html, clase);
            if (k === pasos.length - 1) {
                entrando = false;
                if (ok) descubrir('autenticacion', boton);
            }
        }, MOVIMIENTO ? k * 450 : 0));
    }

    /* =====================================================
       3.4 HOJA DE CÁLCULO DESORDENADA: tres filas con problemas
       ===================================================== */
    const FILAS = {
        3: { nombre: 'Información contradictoria', txt: 'Daniel ya tiene 4.5 en la fila 1. ¿Cuál nota es la verdadera? Con datos así se toman <b>decisiones erróneas</b>.' },
        4: { nombre: 'Dato perdido', txt: 'Falta la nota de Andrés: alguien la borró o nunca se guardó. Un archivo no avisa cuando se <b>pierde</b> un dato.' },
        5: { nombre: 'Información duplicada', txt: 'Es Laura otra vez, escrita distinto. El archivo no se da cuenta de que el dato está <b>repetido</b>.' }
    };
    const hallados = new Set();
    function revisarFila(boton) {
        const n = +boton.dataset.fila, p = FILAS[n], nota = $('[data-hoja-nota]');
        if (!p) {
            boton.classList.add('bien');
            nota.innerHTML = `Fila ${n}: esta fila está bien. Sigue buscando.`;
            return;
        }
        boton.classList.add('problema');
        nota.innerHTML = `<b>Fila ${n} · ${p.nombre}.</b> ${p.txt}`;
        if (!hallados.has(n)) {
            hallados.add(n);
            const li = document.createElement('li');
            li.innerHTML = `${I('triangle-alert')} ${p.nombre}`;
            $('[data-hallazgos]').appendChild(li);
            if (MOVIMIENTO) gsap.from(li, { x: 20, opacity: 0, duration: .4 });
        }
        if (hallados.size === Object.keys(FILAS).length) descubrir('problemas', boton);
    }

    /* =====================================================
       3.6 CONSOLA DEL SGBD: crear, guardar, consultar, modificar, proteger
       ===================================================== */
    const sgbd = { tabla: null, protegida: false, usadas: new Set(), resaltar: null };
    const FUNCIONES = {
        crear: {
            codigo: '<span class="kw">CREATE TABLE</span> estudiantes (\n  nombre VARCHAR(50), grado INT,\n  nota DECIMAL(2,1)\n    <span class="kw">CHECK</span> (nota <span class="kw">BETWEEN</span> 0 <span class="kw">AND</span> 5)\n);',
            hacer: () => { sgbd.tabla = []; return 'Tabla «estudiantes» creada. Los datos se guardarán <b>ordenados en filas y columnas</b>, y la regla solo acepta notas de 0 a 5.'; }
        },
        guardar: {
            codigo: '<span class="kw">INSERT INTO</span> estudiantes <span class="kw">VALUES</span>\n  (<span class="str">\'Daniel\'</span>, 11, 4.5),\n  (<span class="str">\'Laura\'</span>, 11, 3.8);\n<span class="kw">INSERT INTO</span> estudiantes <span class="kw">VALUES</span>\n  (<span class="str">\'Andrés\'</span>, 10, 7.5);',
            hacer: () => {
                sgbd.tabla = ['Daniel 11 4.5', 'Laura 11 3.8'].map(f => f.split(' '));
                return 'La primera instrucción guardó 2 filas. La segunda, con Andrés, se <b>rechazó</b>: 7.5 no cumple la regla de la tabla (notas de 0 a 5). Así el SGBD cuida la <b>integridad</b> de los datos.';
            }
        },
        consultar: {
            codigo: '<span class="kw">SELECT</span> * <span class="kw">FROM</span> estudiantes\n<span class="kw">WHERE</span> nota &gt;= 4.0;',
            hacer: () => { sgbd.resaltar = 0; return '1 fila encontrada. Si la tabla está bien organizada, el SGBD busca rápido aunque haya muchísimas filas: <b>consultas eficientes</b>.'; }
        },
        modificar: {
            codigo: '<span class="kw">UPDATE</span> estudiantes\n<span class="kw">SET</span> nota = 4.8\n<span class="kw">WHERE</span> nombre = <span class="str">\'Daniel\'</span>;',
            hacer: () => { sgbd.tabla[0][2] = '4.8'; sgbd.resaltar = 0; return 'La nota de Daniel cambió en <b>un solo lugar</b>: no quedan copias viejas.'; }
        },
        proteger: {
            codigo: '<span class="kw">GRANT SELECT ON</span> estudiantes\n<span class="kw">TO</span> invitado;\n<span class="cm">-- y una copia de seguridad</span>',
            hacer: () => { sgbd.protegida = true; return 'El usuario «invitado» solo puede <b>consultar</b>, no cambiar. Y se hizo una <b>copia de seguridad</b> para recuperar los datos si algo falla.'; }
        }
    };
    function pintarTabla() {
        const caja = $('[data-sgbd-tabla]');
        if (!sgbd.tabla) { caja.innerHTML = '<p class="tabla-vacia">Todavía no hay ninguna tabla.</p>'; return; }
        const filas = sgbd.tabla.length ? sgbd.tabla.map((f, k) => `<tr class="${k === sgbd.resaltar ? 'resaltada' : ''}">${f.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')
            : '<tr><td colspan="3" class="tabla-vacia">(sin filas)</td></tr>';
        caja.innerHTML = `<p class="tabla-nombre">${I('database')} estudiantes ${sgbd.protegida ? `<span class="candado">${I('lock')} protegida</span>` : ''}</p>
            <table><thead><tr><th>nombre</th><th>grado</th><th>nota</th></tr></thead><tbody>${filas}</tbody></table>`;
        if (MOVIMIENTO && sgbd.resaltar !== null) registrar(gsap.from($('tr.resaltada', caja), { backgroundColor: '#fbbf24', duration: 1 }));
    }
    function usarSgbd(boton) {
        const f = boton.dataset.sgbd, consola = $('[data-sgbd-consola]');
        if (f === 'reiniciar') return reiniciarSgbd();
        if (f !== 'crear' && !sgbd.tabla) return escribir(consola, 'Error: primero hay que <b>crear</b> la tabla.', 'mal');
        if ((f === 'consultar' || f === 'modificar') && !sgbd.tabla.length) return escribir(consola, 'Error: la tabla está vacía. Primero <b>guarda</b> algunos datos.', 'mal');
        sgbd.resaltar = null;
        $('[data-sgbd-codigo]').innerHTML = FUNCIONES[f].codigo;
        escribir(consola, `<span class="kw">&gt;</span> ${boton.textContent.trim().replace(/^\d\.\s*/, '')}`);
        escribir(consola, FUNCIONES[f].hacer(), 'ok');
        pintarTabla();
        boton.classList.add('usado');
        sgbd.usadas.add(f);
        if (sgbd.usadas.size === Object.keys(FUNCIONES).length) descubrir('sgbd', boton);
    }
    function reiniciarSgbd() {
        Object.assign(sgbd, { tabla: null, protegida: false, resaltar: null });
        $('[data-sgbd-codigo]').innerHTML = '<span class="cm">-- Aquí aparece la instrucción</span>';
        $('[data-sgbd-consola]').innerHTML = '';
        $$('[data-sgbd]').forEach(b => b.classList.remove('usado'));
        pintarTabla();
    }

    /* =====================================================
       3.7 ARQUITECTURA: el viaje de una petición
       ===================================================== */
    const VIAJE = [
        { nodo: 'nav', flechas: [], txt: '<b>Navegador:</b> Daniel pulsa «Ver mis notas». La petición sale de su pantalla.' },
        { nodo: 'app', flechas: [1], txt: '<b>Aplicación web:</b> recibe la petición y le pide al SGBD las notas de Daniel.' },
        { nodo: 'sgbd', flechas: [2], txt: '<b>SGBD:</b> revisa que Daniel tenga permiso y busca sus notas. La aplicación nunca toca la base de datos directamente.' },
        { nodo: 'bd', flechas: [3], txt: '<b>Base de datos:</b> entrega las filas guardadas.' },
        { nodo: 'sgbd', flechas: [3], vuelta: true, txt: '<b>SGBD:</b> devuelve a la aplicación solo las notas de Daniel, ordenadas.' },
        { nodo: 'nav', flechas: [1, 2], vuelta: true, txt: '<b>Navegador:</b> la aplicación arma la página y Daniel ve sus notas. Todo en menos de un segundo.' }
    ];
    let paso = 0;
    function pintarViaje() {
        const p = VIAJE[paso - 1];
        $$('.arqui-nodo').forEach(n => n.classList.toggle('on', !!p && n.dataset.nodo === p.nodo));
        $$('.arqui-flecha').forEach(f => {
            f.classList.toggle('on', !!p && p.flechas.includes(+f.dataset.flecha));
            f.classList.toggle('vuelta', !!p && !!p.vuelta);
        });
        $('[data-arqui-nota]').innerHTML = p ? p.txt : 'Pulsa <b>Paso</b> para empezar.';
        $('[data-arqui-cont]').textContent = `Paso ${paso} de ${VIAJE.length}`;
        if (p && MOVIMIENTO) registrar(gsap.fromTo(`.arqui-nodo[data-nodo="${p.nodo}"]`, { scale: 1.08 }, { scale: 1, duration: .4, ease: 'back.out(2)' }));
    }
    function avanzarViaje(boton) {
        if (paso >= VIAJE.length) paso = 0;
        paso++;
        pintarViaje();
        if (paso === VIAJE.length) descubrir('arquitectura', boton);
    }

    /* =====================================================
       MISIÓN 2: dos mensajes de información con lista de control
       ===================================================== */
    const sinTildes = s => normalizar(s).normalize('NFD').replace(/[̀-ͯ]/g, '');
    const DATOS = [/\bdaniel\b/, /\b16\b/, /\b11\b|\bonce\b/, /\bactiv[oa]s?\b/, /\bmatematicas?\b/, /\b4[.,]5\b/];
    const contarDatos = t => DATOS.filter(r => r.test(sinTildes(t))).length;
    const contarPalabras = t => (t.trim().match(/\S+/g) || []).length;
    function medirM2() {
        const m1 = $('[data-msg="1"]').value, m2 = $('[data-msg="2"]').value;
        const d1 = contarDatos(m1), d2 = contarDatos(m2), p1 = contarPalabras(m1), p2 = contarPalabras(m2);
        const distintos = !!m1.trim() && !!m2.trim() && sinTildes(m1).replace(/[^a-z0-9]/g, '') !== sinTildes(m2).replace(/[^a-z0-9]/g, '');
        return [
            { req: 'd1', ok: d1 >= 3, em: `${Math.min(d1, 3)}/3`, falta: 'usar al menos 3 datos en el mensaje 1' },
            { req: 'o1', ok: p1 >= 6, em: `${Math.min(p1, 6)}/6 palabras`, falta: 'escribir el mensaje 1 como una oración completa' },
            { req: 'd2', ok: d2 >= 3, em: `${Math.min(d2, 3)}/3`, falta: 'usar al menos 3 datos en el mensaje 2' },
            { req: 'o2', ok: p2 >= 6, em: `${Math.min(p2, 6)}/6 palabras`, falta: 'escribir el mensaje 2 como una oración completa' },
            { req: 'dif', ok: distintos, em: distintos ? 'sí' : '—', falta: 'que los dos mensajes sean distintos' }
        ];
    }
    function pintarControl() {
        medirM2().forEach(c => {
            const li = $(`[data-control] [data-req="${c.req}"]`);
            li.classList.toggle('cumple', c.ok);
            $('em', li).textContent = c.em;
        });
    }
    function revisarM2(boton) {
        const res = medirM2();
        pintarControl();
        const faltan = res.filter(c => !c.ok);
        if (!faltan.length) {
            const nueva = completarMision('m2', 'constructor-info', 40, boton);
            retro('m2', true, nueva ? '¡Así trabaja una aplicación web! Tomaste datos sueltos y los convertiste en información. Copia tus mensajes y entrégalos.' : '¡Todo en orden! Ya habías completado esta misión.');
        } else {
            retro('m2', false, 'Te falta: ' + faltan.map(c => c.falta).join(' · ') + '. Pista: puedes escribir 4.5 o 4,5.');
        }
    }
    const CLAVE_TEXTO = 'ova-conceptos-basicos-bases-datos-sgbd-mensajes';
    function guardarMensajes() {
        try { localStorage.setItem(CLAVE_TEXTO, JSON.stringify([$('[data-msg="1"]').value, $('[data-msg="2"]').value])); } catch { /* sin almacenamiento */ }
        pintarControl();
    }
    function cargarMensajes() {
        try {
            const [a, b] = JSON.parse(localStorage.getItem(CLAVE_TEXTO)) || ['', ''];
            $('[data-msg="1"]').value = a || ''; $('[data-msg="2"]').value = b || '';
        } catch { /* sin almacenamiento */ }
        pintarControl();
        if (estado.misiones.m2) retro('m2', true, 'Misión completada. Puedes seguir editando y copiar tus mensajes.');
    }
    function copiarM2(boton) {
        const texto = `Mensaje 1: ${$('[data-msg="1"]').value.trim()}\nMensaje 2: ${$('[data-msg="2"]').value.trim()}`;
        const original = boton.innerHTML;
        const listo = () => { boton.innerHTML = `${I('check')} Copiado`; setTimeout(() => { boton.innerHTML = original; }, 1800); };
        if (navigator.clipboard) navigator.clipboard.writeText(texto).then(listo, () => $('[data-msg="1"]').select());
        else $('[data-msg="1"]').select();
    }
    document.addEventListener('input', e => { if (e.target.hasAttribute('data-msg')) guardarMensajes(); });

    /* Misiones 1 y 3: el motor resuelve los casos; aquí se explica cada respuesta.
       Este escuchador se registra después del del motor, así que ve el caso ya resuelto. */
    function explicarCaso(e) {
        const b = e.target.closest('[data-opcion]');
        const caso = b && b.closest('.m3-caso[data-explica]');
        if (!caso) return;
        let ex = $('.explica', caso);
        if (!ex) { ex = document.createElement('p'); ex.className = 'explica'; caso.appendChild(ex); }
        const pista = caso.closest('[data-mision-casos="m3"]')
            ? 'Pista: ¿el usuario envía datos, se identifica, ve muchos registros o ve un resumen?'
            : 'Pista: ¿comunica un mensaje completo por sí solo? Intenta otra vez.';
        ex.innerHTML = caso.classList.contains('resuelto') ? `${I('circle-check')} ${caso.dataset.explica}` : `${I('circle-help')} ${pista}`;
    }

    /* =====================================================
       EVALUACIÓN: las 5 preguntas del original (o1–o4) y 2 nuevas
       (o3 y o4), de menor a mayor dificultad.
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Cuál de las siguientes opciones corresponde a un dato y no a información?',
            opciones: ['El usuario Daniel tiene 28 años y está conectado', 'Daniel', 'El estudiante Daniel obtuvo una nota de 4.5', 'El usuario ingresó correctamente a la plataforma'], correcta: 1,
            bien: 'Correcto: un dato es un hecho aislado que por sí solo no transmite un mensaje completo. «Daniel» es solo un fragmento de la realidad.',
            mal: 'Revisa el concepto de información: las demás opciones combinan varios datos en un mensaje con sentido, así que ya son información.', objetivo: 'o1' },
        { pregunta: '¿Cuál es el propósito principal de la autenticación en una aplicación web?',
            opciones: ['Mostrar reportes estadísticos', 'Guardar datos en formularios', 'Verificar la identidad del usuario', 'Organizar los datos en tablas'], correcta: 2,
            bien: 'Muy bien: la autenticación confirma quién es el usuario que intenta entrar, protege su información y permite personalizar lo que ve.',
            mal: 'La autenticación no muestra reportes ni guarda u organiza datos. Su función es verificar la identidad del usuario al entrar.', objetivo: 'o2' },
        { pregunta: '¿Qué sucede cuando un usuario envía un formulario en una aplicación web?',
            opciones: ['Los datos se eliminan después de enviarse', 'Los datos solo se muestran en pantalla', 'Los datos se validan y se almacenan para su uso posterior', 'Los datos se convierten automáticamente en reportes'], correcta: 2,
            bien: 'Correcto: cuando se envía un formulario, los datos primero se validan y luego se guardan en una base de datos para usarlos más adelante.',
            mal: 'Los datos no se pierden ni se usan solo en pantalla, y tampoco se vuelven reportes solos: primero se validan y se almacenan.', objetivo: 'o2' },
        { pregunta: '¿Cuál de los siguientes NO es un problema de almacenar información sin usar bases de datos?',
            opciones: ['Duplicación de información', 'Mayor seguridad de los datos', 'Dificultad para buscar y actualizar datos', 'Riesgo de pérdida de información'], correcta: 1,
            bien: 'Excelente: guardar datos sin base de datos no aumenta la seguridad, al contrario, la reduce. Por eso «mayor seguridad» no es un problema.',
            mal: 'Revisa los problemas de guardar sin base de datos: la duplicación, la dificultad para buscar y el riesgo de pérdida sí son consecuencias comunes.', objetivo: 'o3' },
        { pregunta: 'Una tienda guarda sus clientes en un archivo de Excel y aparece el mismo cliente dos veces, con teléfonos distintos. ¿Qué problema es?',
            opciones: ['Duplicación de información: el mismo dato está guardado dos veces y no coincide', 'Pérdida de información: el archivo se dañó', 'Falta de seguridad: cualquiera puede abrir el archivo', 'Falta de espacio: el archivo está lleno'], correcta: 0,
            bien: 'Correcto: el cliente está repetido y sus datos se contradicen. Nadie sabe cuál teléfono es el bueno.',
            mal: 'Fíjate en lo que pasa con el cliente: aparece dos veces, con datos que no coinciden.', objetivo: 'o3' },
        { pregunta: '¿Cuál es la función principal de un Sistema Gestor de Bases de Datos (SGBD)?',
            opciones: ['Diseñar páginas web', 'Crear gráficos estadísticos', 'Administrar, proteger y permitir el uso de una base de datos', 'Reemplazar la base de datos'], correcta: 2,
            bien: 'Muy bien: el SGBD es el software que crea, administra, protege y da acceso a la información guardada en una base de datos.',
            mal: 'Un SGBD no diseña páginas web ni reemplaza la base de datos: la administra para que los datos estén seguros, organizados y disponibles.', objetivo: 'o4' },
        { pregunta: 'Daniel pulsa «Ver mis notas». ¿En qué orden viaja esa petición?',
            opciones: ['Navegador → SGBD → Aplicación web → Base de datos', 'Navegador → Base de datos → Aplicación web → SGBD', 'Aplicación web → Navegador → SGBD → Base de datos', 'Navegador → Aplicación web → SGBD → Base de datos'], correcta: 3,
            bien: 'Correcto: el navegador le pide a la aplicación, la aplicación le pide al SGBD y solo el SGBD entra a la base de datos.',
            mal: 'Recuerda: la aplicación nunca toca la base de datos directamente; siempre le pide los datos al SGBD.', objetivo: 'o4' }
    ];

    /* Botones propios del OVA que no son data-accion */
    function alClic(b) {
        if (b.dataset.fila) return revisarFila(b);
        if (b.dataset.sgbd) return usarSgbd(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.portada-log .linea', slide), { x: -20, opacity: 0 }, { x: 0, opacity: 1, duration: .4, stagger: .35, ease: 'power2.out', delay: .3, clearProps: 'transform,opacity' }))
        },
        acciones: {
            organizar, desordenar, entrar,
            'arqui-paso': avanzarViaje,
            'arqui-reiniciar': () => { paso = 0; pintarViaje(); },
            'revisar-m2': revisarM2,
            'copiar-m2': copiarM2
        },
        alClic,
        alIniciar: () => { pintarTabla(); pintarViaje(); cargarMensajes(); },
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Ya sabes por qué una aplicación web necesita una base de datos y un SGBD.' }
        }
    });
    document.addEventListener('click', explicarCaso);
    // Enter en la contraseña también inicia sesión
    document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('[data-login]')) entrar($('[data-accion="entrar"]')); });
})();
