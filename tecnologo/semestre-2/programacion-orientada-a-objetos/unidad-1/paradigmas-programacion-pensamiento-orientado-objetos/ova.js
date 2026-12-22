/* =========================================================
   OVA Paradigmas y pensamiento orientado a objetos
   Familia Laboratorio de código (POO, unidad 1). Migrado del
   formato anterior. El motor común (comun/motor.js) se encarga de
   la navegación, el modo celular, el progreso, las insignias, la
   misión por casos (misión 1) y la evaluación. Aquí va solo lo
   propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-paradigmas-pensamiento-oo-v2',
        xpMax: 170,                                  // misiones 30+40+30 y 7 descubrimientos de 10
        descubrimientos: ['lentes', 'combinar', 'objetos', 'responsabilidad', 'pilares', 'polimorfismo', 'errores'],
        iconoDescubrimientos: 'search',
        colores: ['#22c55e', '#fbbf24', '#16a34a', '#f59e0b', '#86efac']
    });
    const { MOVIMIENTO, $, $$, I, descubrir, completarMision, retro, registrar, estado } = ova;

    /* Fábrica de descubrimiento: botones de «lente» → ficha con código */
    function grupoTocable(prefijo, datos, descId) {
        const vistos = new Set();
        $(`[data-${prefijo}]`).closest('.lente-grid').insertAdjacentHTML('afterend', `<div class="comprueba" data-comprueba="${descId}" aria-live="polite"></div>`);
        return b => {
            const d = datos[+b.dataset[prefijo]];
            $$(`[data-${prefijo}]`).forEach(x => x.classList.toggle('activa', x === b));
            b.classList.add('visto');
            vistos.add(b.dataset[prefijo]);
            $('[data-' + prefijo + '-capa]').textContent = `${vistos.size} de ${datos.length} explorados`;
            $('[data-' + prefijo + '-titulo]').textContent = d.t;
            $('[data-' + prefijo + '-texto]').textContent = d.x;
            const cod = $('[data-' + prefijo + '-codigo]');
            if (cod && d.c) cod.textContent = d.c;
            if (vistos.size === datos.length) preguntar(descId);
        };
    }

    /* Comprobación breve: al explorar todo el grupo aparece una pregunta.
       El descubrimiento (y sus XP) llega al acertarla. */
    const COMPRUEBA = {
        lentes: { p: '«Recorre la lista, compara cada precio y guarda el menor». ¿Qué lente describe esa solución?',
            ops: ['Declarativa', 'Imperativa', 'Funcional'], ok: 1,
            bien: 'Sí: son órdenes en secuencia que van cambiando el valor guardado.',
            mal: 'Fíjate en los verbos: recorre, compara, guarda. ¿Dice qué resultado quiere o qué pasos dar?' },
        combinar: { p: 'La clase <code>Pedido</code> suma sus productos con un stream y una lambda. ¿Qué muestra ese código?',
            ops: ['Que Java combina objetos y estilo funcional', 'Que dejó de ser orientado a objetos', 'Que cada lenguaje usa un solo paradigma'], ok: 0,
            bien: 'Sí: la clase aporta los objetos y el stream, el estilo funcional.',
            mal: 'Revisa: hay una clase y también una transformación. ¿Un estilo elimina al otro?' },
        objetos: { p: 'En la tienda de sombreros, cada producto conoce su <code>talla</code>. ¿A qué pregunta responde ese dato?',
            ops: ['¿Quiénes participan?', '¿Qué hacen?', '¿Qué saben?'], ok: 2,
            bien: 'Sí: la talla es un atributo, un dato que el objeto conoce.',
            mal: 'La talla no es una entidad ni una acción: es un dato del producto.' },
        responsabilidad: { p: '¿Dónde debe vivir la regla «no vender más sombreros de los que hay»?',
            ops: ['En la pantalla de ventas', 'En Producto, que conoce su stock', 'En cada pantalla que venda'], ok: 1,
            bien: 'Sí: quien conoce el dato protege la regla, y así queda en un solo lugar.',
            mal: 'Si la regla vive en las pantallas, hay que repetirla en cada una. ¿Quién conoce el stock?' },
        pilares: { p: 'Una cuenta solo deja cambiar su saldo con <code>depositar()</code> y <code>retirar()</code>. ¿Qué principio se ve?',
            ops: ['Herencia', 'Polimorfismo', 'Encapsulamiento'], ok: 2,
            bien: 'Sí: el saldo queda protegido detrás de operaciones controladas.',
            mal: 'No hay subtipos ni respuestas distintas: hay un dato protegido.' },
        errores: { p: 'Una cooperativa maneja socios, créditos y reglas de pago. ¿Cómo conviene organizar el sistema?',
            ops: ['Con muchas clases, aunque sobren', 'Con entidades que tienen datos y tareas', 'Con una sola lista de pasos'], ok: 1,
            bien: 'Sí: es un dominio con entidades y reglas, donde la lente de objetos ayuda.',
            mal: 'Hay entidades con reglas propias. Más clases o más pasos no las organizan por sí solos.' }
    };
    function preguntar(id) {
        const q = COMPRUEBA[id], caja = $(`[data-comprueba="${id}"]`);
        if (caja.childElementCount) return;
        caja.previousElementSibling.classList.add('explorada');   // tarjetas más compactas: la pregunta cabe en la lámina
        caja.innerHTML = `<div class="m3-caso"><p><b>Comprueba:</b> ${q.p}</p>
            <div>${q.ops.map((o, i) => `<button type="button" data-comprobar="${id}" data-i="${i}">${o}</button>`).join('')}</div>
            <p class="retro" data-retro="c-${id}"></p></div>`;
        gsap.fromTo(caja, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: .4, clearProps: 'transform,opacity' });
    }
    function comprobar(b) {
        const id = b.dataset.comprobar, q = COMPRUEBA[id], caso = b.closest('.m3-caso');
        if (caso.classList.contains('resuelto')) return;
        const ok = +b.dataset.i === q.ok;
        $$('button', caso).forEach(x => x.classList.remove('mal'));
        b.classList.add(ok ? 'ok' : 'mal');
        caso.classList.toggle('resuelto', ok);
        retro('c-' + id, ok, ok ? q.bien : q.mal);
        if (ok) descubrir(id, b);
    }

    /* =====================================================
       CONTENIDO · datos de cada lámina
       ===================================================== */
    const LENTES = [
        { t: 'Imperativo', x: 'Expresa una secuencia de órdenes y cambios de estado. Se enfoca en cómo avanzar.',
          c: 'double total = 0;\nfor (double precio : precios) {\n  total += precio;\n}' },
        { t: 'Declarativo', x: 'Describe la condición o resultado buscado y delega el procedimiento.',
          c: 'productos.stream()\n  .filter(p -> p.stock() == 0)\n  .toList();' },
        { t: 'Funcional', x: 'Transforma datos mediante funciones componibles y reduce efectos externos.',
          c: 'precios.stream()\n  .map(p -> p * 0.9)\n  .reduce(0.0, Double::sum);' },
        { t: 'Orientado a objetos', x: 'Distribuye estado y responsabilidades entre entidades que colaboran.',
          c: 'carrito.agregar(item);\ncarrito.calcularTotal();' }
    ];
    const verLente = grupoTocable('lente', LENTES, 'lentes');

    const COMBOS = [
        { t: 'Java con objetos', x: 'Clases con estado interno y métodos que colaboran entre sí.',
          c: 'class Pedido {\n  double total;\n  void confirmar() { … }\n}' },
        { t: 'Java imperativo', x: 'Variables, condiciones y bucles que ordenan cada paso.',
          c: 'if (stock > 0) {\n  stock--;\n} else {\n  avisar();\n}' },
        { t: 'Java funcional', x: 'Streams, lambdas y transformaciones sin efectos externos.',
          c: 'pedidos.stream()\n  .map(p -> p.total)\n  .reduce(0.0, Double::sum);' }
    ];
    const verCombo = grupoTocable('combo', COMBOS, 'combinar');

    const PREGUNTAS = [
        { t: '¿Quiénes participan?', x: 'Identifica las entidades del dominio.',
          c: 'Cliente, Pedido, Producto' },
        { t: '¿Qué saben?', x: 'Esos son los atributos: los datos que cada objeto conoce.',
          c: 'nombre, estado, precio' },
        { t: '¿Qué hacen?', x: 'Esos son los métodos: las acciones coherentes con su propósito.',
          c: 'comprar(), confirmar(), calcular()' },
        { t: '¿Cómo colaboran?', x: 'Las relaciones: qué objeto crea, contiene o usa a otro.',
          c: 'Cliente crea Pedido;\nPedido contiene productos.' }
    ];
    const verPreg = grupoTocable('preg', PREGUNTAS, 'objetos');

    const DISENIOS = [
        { t: 'Diseño acoplado', x: 'La pantalla calcula el total y modifica el stock: la lógica del negocio queda esparcida y frágil.',
          c: '// pantalla.java (MAL)\ntotal = sumar(items);\nproducto.stock--;' },
        { t: 'Diseño cohesivo', x: 'Pedido calcula su total; Producto controla su stock. Cada regla vive donde pertenece.',
          c: 'pedido.calcularTotal();\nproducto.descontarStock();' }
    ];
    const verDisenio = grupoTocable('disenio', DISENIOS, 'responsabilidad');

    const PILARES = [
        { t: 'Abstracción', x: 'Conserva lo relevante para el propósito del modelo y omite el resto.' },
        { t: 'Encapsulamiento', x: 'Protege el estado detrás de operaciones controladas.' },
        { t: 'Herencia', x: 'Especializa un tipo y reutiliza comportamiento coherente.' },
        { t: 'Polimorfismo', x: 'El mismo mensaje produce respuestas propias de cada tipo.' }
    ];
    const verPilar = grupoTocable('pilar', PILARES, 'pilares');

    /* ---------- Polimorfismo: ejecutar area() ---------- */
    const polyVistos = new Set();
    function polyRun(boton) {
        const f = $('[data-poly-figura]').value;
        const consola = $('[data-poly-consola]');
        const d = document.createElement('div');
        if (f === 'circulo') {
            d.innerHTML = '&gt; figura = new Circulo(3)<br>&gt; figura.area() → <b>' + (Math.PI * 9).toFixed(4) + '</b>  <span class="cm">// π·r²</span>';
        } else {
            d.innerHTML = '&gt; figura = new Rectangulo(3, 4)<br>&gt; figura.area() → <b>12</b>  <span class="cm">// ancho·alto</span>';
        }
        consola.appendChild(d);
        consola.scrollTop = consola.scrollHeight;
        if (MOVIMIENTO) registrar(gsap.fromTo(d, { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: .3 }));
        polyVistos.add(f);
        if (polyVistos.size === 2) descubrir('polimorfismo', boton);
    }

    const CUANDO = [
        { t: 'Automatización paso a paso', x: 'Lente imperativa: la solución es naturalmente una secuencia de órdenes.' },
        { t: 'Consultas y reglas', x: 'Lente declarativa: describes qué conjunto o condición quieres.' },
        { t: 'Transformar colecciones', x: 'Lente funcional: componer filtrar, transformar y reducir.' },
        { t: 'Dominio con entidades y reglas', x: 'Lente de objetos: entidades que conocen datos y hacen cosas.' },
        { t: 'Sistema real', x: 'Combinación consciente: los lenguajes modernos mezclan varias lentes.' }
    ];
    const verCuando = grupoTocable('cuando', CUANDO, 'errores');

    /* =====================================================
       MISIÓN 2 · Modela biblioteca o tienda
       ===================================================== */
    const MODELOS = {
        biblioteca: [
            { n: 'Libro', a: 'titulo, autor, disponible', m: 'prestar(), devolver()' },
            { n: 'Usuario', a: 'nombre, identificacion', m: 'solicitarPrestamo()' },
            { n: 'Préstamo', a: 'fechaInicio, fechaLimite', m: 'confirmar(), calcularVencimiento()' }
        ],
        tienda: [
            { n: 'Producto', a: 'nombre, precio, stock', m: 'aplicarDescuento(), descontarStock()' },
            { n: 'Cliente', a: 'nombre, correo', m: 'comprar()' },
            { n: 'Pedido', a: 'items, estado', m: 'confirmar(), calcularTotal()' }
        ]
    };
    /* Miembros por ubicar: m = miembro, c = índice de su clase en MODELOS, p = pista */
    const MIEMBROS = {
        biblioteca: [
            { m: 'titulo', c: 0, p: 'es un dato que describe la obra.' },
            { m: 'solicitarPrestamo()', c: 1, p: '¿quién hace la solicitud?' },
            { m: 'fechaLimite', c: 2, p: 'cambia cada vez que se presta un libro.' },
            { m: 'nombre', c: 1, p: 'identifica a una persona.' },
            { m: 'calcularVencimiento()', c: 2, p: 'necesita las fechas de inicio y límite.' },
            { m: 'devolver()', c: 0, p: 'cambia el dato disponible.' }
        ],
        tienda: [
            { m: 'precio', c: 0, p: 'es un dato de cada sombrero.' },
            { m: 'comprar()', c: 1, p: '¿quién realiza esa acción?' },
            { m: 'items', c: 2, p: 'es la lista de lo que se compra en una venta.' },
            { m: 'correo', c: 1, p: 'sirve para contactar a una persona.' },
            { m: 'calcularTotal()', c: 2, p: 'necesita la lista de items.' },
            { m: 'descontarStock()', c: 0, p: 'cambia el dato stock.' }
        ]
    };
    let dominio = '';
    function empezarModelo() {
        const d = $('[data-modelo-dominio]').value;
        if (!d) return retro('m2', false, 'Elige primero un dominio: biblioteca o tienda de sombreros.');
        dominio = d;
        const vista = $('[data-modelo-vista]');
        vista.innerHTML = '<div class="casos dos-col">' + MIEMBROS[d].map((x, k) =>
            `<div class="m3-caso" data-miembro="${k}"><p><code>${x.m}</code></p><div>${MODELOS[d].map((c, n) =>
                `<button type="button" data-asigna="${n}">${c.n}</button>`).join('')}</div></div>`).join('') + '</div>';
        gsap.fromTo($$('.m3-caso', vista), { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: .4, stagger: .06, clearProps: 'transform,opacity' });
        retro('m2', true, '¿Qué clase sabe o hace cada cosa? 0 de 6 miembros ubicados.');
    }
    function asignar(b) {
        const caso = b.closest('.m3-caso'), x = MIEMBROS[dominio][+caso.dataset.miembro];
        if (caso.classList.contains('resuelto')) return;
        const ok = +b.dataset.asigna === x.c;
        $$('button', caso).forEach(y => y.classList.remove('mal'));
        b.classList.add(ok ? 'ok' : 'mal');
        if (!ok) return retro('m2', false, `Pista para <code>${x.m}</code>: ${x.p}`);
        caso.classList.add('resuelto');
        const vista = $('[data-modelo-vista]'), listos = $$('.m3-caso.resuelto', vista).length;
        if (listos < MIEMBROS[dominio].length) return retro('m2', true, `¡Bien! ${listos} de 6 miembros ubicados.`);
        vista.innerHTML = MODELOS[dominio].map(c =>
            `<div class="modelo-clase"><b>${c.n}</b><span>atributos: ${c.a}</span><span>métodos: ${c.m}</span></div>`).join('');
        gsap.fromTo(vista.children, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: .4, stagger: .12, clearProps: 'transform,opacity' });
        const nueva = completarMision('m2', 'modelador', 40, vista);
        retro('m2', true, nueva ? `¡Misión completada! Ubicaste los seis miembros y este es el modelo completo de ${dominio === 'biblioteca' ? 'la biblioteca' : 'la tienda de sombreros'}.` : '¡Modelo correcto! Ya habías completado esta misión.');
    }

    /* =====================================================
       MISIÓN 3 · Explica y conecta (lista de control)
       ===================================================== */
    const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    function medirM3() {
        const t = $('[data-explica]').value, n = norm(t);
        const ejemplo = t.trim().length > 60;
        const dato = /(nombre|precio|stock|saldo|titulo|fecha|correo|identificacion|atributo|dato|edad|historia|diagnostico|direccion|telefono|cedula|documento|codigo|placa|cantidad|nota)/.test(n);
        const estado = /(privad|encapsul|ocult|proteg|acceso)/.test(n);
        const operacion = /(metodo|getter|setter|operacion|calcular|validar|controlad|[a-z]\s*\([^)]*\))/.test(n);
        return [
            { req: 'ejemplo', ok: ejemplo, em: ejemplo ? 'sí' : '—', falta: 'un ejemplo concreto de más de 60 caracteres' },
            { req: 'dato', ok: dato, em: dato ? 'sí' : '—', falta: 'nombrar un dato relevante (precio, stock, saldo…)' },
            { req: 'estado', ok: estado, em: estado ? 'sí' : '—', falta: 'explicar cómo se protege el estado (privado/encapsulado)' },
            { req: 'operacion', ok: operacion, em: operacion ? 'sí' : '—', falta: 'mencionar una operación controlada (método, getter/setter)' }
        ];
    }
    function pintarControl() {
        medirM3().forEach(c => {
            const li = $(`[data-control] [data-req="${c.req}"]`);
            li.classList.toggle('cumple', c.ok);
            $('em', li).textContent = c.em;
        });
    }
    function revisarM3(boton) {
        const faltan = medirM3().filter(c => !c.ok);
        pintarControl();
        if (!faltan.length) {
            const nueva = completarMision('m3', 'arquitecto', 30, boton);
            retro('m3', true, nueva ? '¡Misión completada! Abstracción y encapsulamiento bien explicados.' : '¡Todo en orden! Ya habías completado esta misión.');
        } else {
            retro('m3', false, 'Te falta: ' + faltan.map(c => c.falta).join(' · ') + '.');
        }
    }
    document.addEventListener('input', e => { if (e.target.hasAttribute('data-explica')) pintarControl(); });

    /* =====================================================
       EVALUACIÓN: las 10 preguntas del original contrarreloj
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Qué expresa un paradigma de programación?',
          opciones: ['Una única sintaxis', 'Una forma de organizar y resolver problemas', 'Una marca de computador', 'Solo un lenguaje'],
          correcta: 1, bien: 'Correcto. Es una lente para estructurar soluciones.', mal: 'Un paradigma es una forma de organizar y resolver problemas, no una sintaxis ni un lenguaje.', objetivo: 'o1' },
        { pregunta: '¿Qué enfoque detalla pasos y cambios de estado?',
          opciones: ['Imperativo', 'Declarativo', 'Funcional puro', 'UML'],
          correcta: 0, bien: 'Correcto. El imperativo indica cómo avanzar.', mal: 'Pista: «cómo avanzar» paso a paso es el enfoque imperativo.', objetivo: 'o2' },
        { pregunta: '¿Qué paradigma destaca en una consulta SQL?',
          opciones: ['POO', 'Declarativo', 'Imperativo únicamente', 'Ninguno'],
          correcta: 1, bien: 'Correcto. SQL describe el conjunto deseado.', mal: 'SQL describe el conjunto deseado: eso es declarativo.', objetivo: 'o2' },
        { pregunta: '¿Qué operación es típica del estilo funcional?',
          opciones: ['map y reduce', 'new únicamente', 'SELECT siempre', 'extends únicamente'],
          correcta: 0, bien: 'Correcto. El estilo funcional compone transformaciones.', mal: 'map/reduce componen transformaciones: estilo funcional.', objetivo: 'o2' },
        { pregunta: '¿Cuál paradigma modela entidades mediante objetos?',
          opciones: ['Imperativo', 'Declarativo', 'POO', 'Ensamblador'],
          correcta: 2, bien: 'Correcto. POO distribuye estado y responsabilidades.', mal: 'Pista: entidades con estado y responsabilidades = objetos.', objetivo: 'o2' },
        { pregunta: '¿Qué pregunta ayuda a pensar en objetos?',
          opciones: ['¿Qué color tendrá el editor?', '¿Quién sabe y hace cada cosa?', '¿Cuántos comentarios escribo?', '¿Qué teclado uso?'],
          correcta: 1, bien: 'Correcto. Las responsabilidades orientan el modelo.', mal: 'Pensar en objetos es preguntar quién sabe y hace cada cosa.', objetivo: 'o3' },
        { pregunta: '¿Qué principio oculta el estado tras operaciones?',
          opciones: ['Herencia', 'Encapsulamiento', 'Polimorfismo', 'Bucle'],
          correcta: 1, bien: 'Correcto. Encapsular controla el acceso al estado.', mal: 'Ocultar estado tras operaciones controladas = encapsulamiento.', objetivo: 'o3' },
        { pregunta: 'Circulo y Rectangulo responden distinto a area(). ¿Qué se observa?',
          opciones: ['Abstracción solamente', 'Polimorfismo', 'Consulta SQL', 'Procedimiento lineal'],
          correcta: 1, bien: 'Correcto. El mismo mensaje tiene respuestas específicas.', mal: 'Mismo mensaje, respuestas propias de cada tipo = polimorfismo.', objetivo: 'o3' },
        { pregunta: '¿Cuál afirmación sobre lenguajes modernos es más precisa?',
          opciones: ['Cada lenguaje admite un solo paradigma', 'Muchos lenguajes combinan varios paradigmas', 'POO impide usar funciones', 'Declarativo significa sin datos'],
          correcta: 1, bien: 'Correcto. Los lenguajes multiparadigma combinan estilos.', mal: 'Java, por ejemplo, combina objetos, imperativo y funcional.', objetivo: 'o1' },
        { pregunta: '¿Cuál diseño asigna mejor responsabilidades?',
          opciones: ['La pantalla modifica todo', 'Pedido calcula total y Producto controla stock', 'Una clase hace todas las tareas', 'Los atributos ejecutan métodos externos'],
          correcta: 1, bien: 'Correcto. Cada objeto debe responder por lo suyo.', mal: 'Pista: la regla debe vivir en el objeto dueño del dato.', objetivo: 'o3' }
    ];

    /* Botones propios del OVA que no son data-accion */
    function alClic(b) {
        if (b.dataset.comprobar !== undefined) return comprobar(b);
        if (b.dataset.asigna !== undefined) return asignar(b);
        if (b.dataset.lente !== undefined) return verLente(b);
        if (b.dataset.combo !== undefined) return verCombo(b);
        if (b.dataset.preg !== undefined) return verPreg(b);
        if (b.dataset.disenio !== undefined) return verDisenio(b);
        if (b.dataset.pilar !== undefined) return verPilar(b);
        if (b.dataset.cuando !== undefined) return verCuando(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.codigo', slide), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: 'back.out(1.6)', delay: .2, clearProps: 'transform' }))
        },
        acciones: {
            'poly-run': polyRun,
            'modelo-empezar': empezarModelo,
            'revisar-m3': revisarM3
        },
        alClic,
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Sabes cambiar de lente y pensar en objetos.' }
        }
    });
})();
