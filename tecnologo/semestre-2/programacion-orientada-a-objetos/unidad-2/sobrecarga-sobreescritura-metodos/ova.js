/* =========================================================
   OVA Sobrecarga y sobreescritura de métodos
   Familia Laboratorio de código (POO, unidad 2). Migrado del
   formato anterior. El motor común (comun/motor.js) se encarga de
   la navegación, el modo celular, el progreso, las insignias, la
   misión por casos (3) y la evaluación. Aquí va solo lo propio.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-sobrecarga-sobreescritura-v1',
        xpMax: 150,                                  // misiones 40+30+20 y 6 descubrimientos de 10
        descubrimientos: ['comparacion', 'tecnicas', 'despacho', 'override', 'equivalencia', 'radar'],
        iconoDescubrimientos: 'search',
        colores: ['#22c55e', '#fbbf24', '#16a34a', '#f59e0b', '#86efac']
    });
    const { MOVIMIENTO, $, $$, descubrir, completarMision, retro, registrar } = ova;

    /* Botones «lente» → ficha con código */
    function grupoTocable(prefijo, datos, descId) {
        const vistos = new Set();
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
            if (vistos.size === datos.length) abrirPregunta(descId);
        };
    }

    /* ---------- Preguntas de comprobación ----------
       Al terminar de explorar una lámina aparece su pregunta; el
       descubrimiento se gana al acertar. Las que traen «practica» no dan XP. */
    const PREGUNTAS = {
        comparacion: { p: '<code>Email</code> extiende <code>Notificacion</code> y vuelve a escribir <code>enviar(String texto)</code> con la misma firma. ¿Qué es?',
          ops: ['Sobrecarga', 'Sobreescritura', 'Error de compilación'], ok: 1,
          bien: 'Es la misma firma en una subclase: en ejecución responde el objeto real.',
          mal: 'Mira la firma: ¿cambió la lista de parámetros o es la misma de la superclase?' },
        tecnicas: { p: 'Ya existe <code>int calcularFlete(int kilos)</code>. ¿Qué línea añade una sobrecarga válida?',
          ops: ['<code>double calcularFlete(int kilos)</code>', '<code>int calcularFlete(int peso)</code>', '<code>int calcularFlete(int kilos, String municipio)</code>'], ok: 2,
          bien: 'Cambió la lista de parámetros, así que la firma es otra.',
          mal: 'Ni el tipo de retorno ni el nombre del parámetro hacen distinta la firma.' },
        override: { p: 'Con la pieza <code>super.enviar()</code>, ¿qué devuelve <code>new Email().enviar("Hola")</code>?',
          ops: ['<code>Registro: Hola | Email enviado</code>', '<code>Hola | Email enviado</code>', '<code>Registro: Hola</code>'], ok: 0,
          bien: 'Primero se obtiene el texto de la base y luego se añade el detalle propio.',
          mal: 'Sigue el orden: ¿qué devuelve super.enviar(t) y qué se le suma después?' },
        equivalencia: { p: '<code>a</code> y <code>b</code> son dos objetos <code>Punto</code> creados con <code>new Punto(3, 4)</code>. La clase sobrescribe <code>equals()</code> y <code>hashCode()</code> según su contenido. ¿Qué es cierto?',
          ops: ['<code>a == b</code> es true', '<code>a.equals(b)</code> es true y <code>a == b</code> es false', 'Las dos comparaciones son false'], ok: 1,
          bien: 'Tienen el mismo contenido, pero son dos objetos distintos.',
          mal: 'Una comparación mira si es el mismo objeto; la otra, si tienen el mismo contenido.' },
        uml: { p: '<code>Perro</code> sobrescribe <code>hablar()</code> y además ofrece <code>hablar(veces: int)</code>. ¿Qué escribes en su caja?',
          ops: ['Solo <code>+ hablar(veces: int): String</code>', 'Nada: ya está en <code>Animal</code>', '<code>+ hablar(): String</code> y <code>+ hablar(veces: int): String</code>'], ok: 2,
          bien: 'La primera línea representa la sobreescritura; la segunda, con otra firma, la sobrecarga.',
          mal: 'La caja de la subclase muestra lo que redefine y también lo que añade.', practica: true },
        radar: { p: '<code>Animal</code> solo tiene <code>hablar()</code>. En <code>Perro</code> escribes <code>@Override String hablar(int veces)</code>. ¿Qué pasa?',
          ops: ['Compila como sobreescritura', 'Compila: @Override elige la sobrecarga', 'No compila: no sobrescribe ningún método'], ok: 2,
          bien: 'La firma es otra; sin @Override sería una sobrecarga válida.',
          mal: '@Override pide verificar que la firma exista en la superclase. ¿Existe hablar(int)?' }
    };
    function pintarPreguntas() {
        $$('[data-comprueba]').forEach(c => {
            const q = PREGUNTAS[c.dataset.comprueba];
            c.innerHTML = `<p><b>Comprueba:</b> ${q.p}</p><div>${q.ops.map((o, k) =>
                `<button type="button" data-comp="${k}">${o}</button>`).join('')}</div><p class="retro" aria-live="polite"></p>`;
        });
    }
    function abrirPregunta(id) {
        const c = $(`[data-comprueba="${id}"]`);
        if (!c.hidden) return;
        c.hidden = false;
        if (MOVIMIENTO) gsap.from(c, { y: 12, opacity: 0, duration: .4 });
    }
    function responderPregunta(b) {
        const c = b.closest('[data-comprueba]'), id = c.dataset.comprueba, q = PREGUNTAS[id];
        if (c.classList.contains('resuelto')) return;
        const ok = +b.dataset.comp === q.ok, r = $('.retro', c);
        $$('button', c).forEach(x => x.classList.remove('mal'));
        b.classList.add(ok ? 'ok' : 'mal');
        r.className = 'retro ' + (ok ? 'ok' : 'mal');
        r.innerHTML = ok ? 'Correcto. ' + q.bien : 'Todavía no. ' + q.mal + ' Inténtalo otra vez.';
        if (!ok) return;
        c.classList.add('resuelto');
        if (!q.practica) descubrir(id, b);
    }

    /* =====================================================
       CONTENIDO
       ===================================================== */
    const PISTAS = [
        { t: 'Qué varía', x: 'Sobrecarga: los argumentos o tipos. Sobreescritura: el objeto concreto que responde.',
          c: 'sumar(2,3) / sumar(2,3,4)\nPerro.hablar() / Gato.hablar()' },
        { t: 'Dónde vive', x: 'Sobrecarga: en la misma clase, o en una subclase que añade otra firma. Sobreescritura: superclase y subclase.',
          c: 'class A { m(int) m(String) }\nclass B extends A {\n  m(int)     // sobreescritura\n  m(double)  // sobrecarga\n}' },
        { t: 'Cuándo se decide', x: 'Sobrecarga: en compilación (despacho estático). Sobreescritura: en ejecución (despacho dinámico).',
          c: 'compilación → firma\nejecución → objeto real' },
        { t: 'Cómo se escribe', x: 'Sobrecarga: firmas con listas de parámetros distintas. Sobreescritura: misma firma + @Override.',
          c: 'int sumar(int,int)\ndouble sumar(double,double)\n// vs @Override mismo m()' }
    ];
    const verPis = grupoTocable('pis', PISTAS, 'comparacion');

    const SOB = [
        { t: 'Con delegación', x: 'Envías ñame desde San Andrés de Sotavento. Si no indicas el municipio, la firma corta llama a la larga con el destino habitual.',
          c: 'int calcularFlete(int kilos) {\n  return calcularFlete(kilos,\n      "Montería");\n}\nint calcularFlete(int kilos,\n        String municipio) {\n  return kilos\n      * tarifa(municipio);\n}' },
        { t: 'Con varargs', x: 'int... valores acepta cualquier cantidad; valida cuando el contrato exige datos.',
          c: 'int sumar(int... valores) {\n  if (valores.length == 0)\n    throw new\n      IllegalArgumentException();\n  // suma todos…\n}' },
        { t: 'Por firma', x: 'Tipos o cantidad distintos crean firmas válidas; solo el retorno no alcanza.',
          c: 'int sumar(int a, int b)\ndouble sumar(double a,\n             double b)\nint sumar(int a, int b,\n          int c)' }
    ];
    const verSob = grupoTocable('sob', SOB, 'tecnicas');

    const OVE = [
        { t: 'La base', x: 'Notificacion define el comportamiento heredable.',
          c: 'class Notificacion {\n  String enviar(String t) {\n    return "Registro: " + t;\n  }\n}' },
        { t: '@Override', x: 'Misma firma, cuerpo nuevo: el compilador verifica que sí sobrescribe.',
          c: '@Override\nString enviar(String t) {\n  // nueva implementación\n}' },
        { t: 'super.enviar()', x: 'Reutiliza el método de la superclase antes de añadir el detalle propio.',
          c: 'String enviar(String t) {\n  String base =\n      super.enviar(t);\n  return base\n      + " | Email enviado";\n}' }
    ];
    const verOve = grupoTocable('ove', OVE, 'override');

    const EQO = [
        { t: 'sumar(otro)', x: 'Java no permite operadores propios como + para objetos: usa métodos explícitos.',
          c: 'v1.sumar(v2)   // método\n// no: v1 + v2' },
        { t: '== vs equals()', x: '== compara identidad de referencias; equals() puede comparar contenido.',
          c: 'a == b      // mismo objeto\na.equals(b) // mismo valor' },
        { t: 'equals + hashCode', x: 'Si sobrescribes equals(), sobrescribe hashCode(): objetos iguales deben dar el mismo código.',
          c: '@Override equals(…)\n@Override hashCode()' }
    ];
    const verEqo = grupoTocable('eqo', EQO, 'equivalencia');

    const RADAR = [
        { t: '✘ Misma firma dos veces', x: 'Dos métodos con la misma firma en una clase producen error de compilación: cambia la lista de parámetros.' },
        { t: '✘ @Override elige sobrecarga', x: '@Override solo verifica que realmente sobrescribes un método heredado; no selecciona sobrecargas.' },
        { t: '✘ Parámetro extra = override', x: 'Agregar un parámetro crea otra firma: es sobrecarga. Con @Override el compilador detecta el error.' },
        { t: '✘ varargs sin validar', x: 'int... valores necesita validación cuando el contrato exige al menos un argumento.' }
    ];
    const verRad = grupoTocable('rad', RADAR, 'radar');

    /* ---------- Simulador de despacho estático ---------- */
    let mostrarCorri = false;
    function mostrarRun(boton) {
        if (mostrarCorri) return;
        mostrarCorri = true;
        const consola = $('[data-mostrar-consola]');
        const lineas = [
            '&gt; Object dato = "Hola";',
            '&gt; f.mostrar(dato)  → <b>"Objeto: Hola"</b>',
            '  <span class="cm">-- la variable es Object: firma mostrar(Object)</span>',
            '&gt; f.mostrar("Hola") → <b>"Texto: Hola"</b>',
            '  <span class="cm">-- literal String: firma mostrar(String)</span>'
        ];
        lineas.forEach((l, k) => setTimeout(() => {
            const d = document.createElement('div');
            d.innerHTML = l;
            consola.appendChild(d);
            consola.scrollTop = consola.scrollHeight;
            if (MOVIMIENTO) gsap.fromTo(d, { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: .3 });
            if (k === lineas.length - 1) descubrir('despacho', boton);
        }, MOVIMIENTO ? k * 450 : 0));
    }
    function mostrarReset() { $('[data-mostrar-consola]').innerHTML = ''; mostrarCorri = false; }

    /* =====================================================
       MISIÓN 1 · Calculadora flexible
       ===================================================== */
    const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    function medirM1() {
        const t = $('[data-calc]').value, n = norm(t);
        const clase = /class\s+calculadora\b/.test(n);
        const firmas = (n.match(/\b(?:int|double|float|long)\s+sumar\s*\(/g) || []).length;
        const varargs = /\.\.\.\s*\w/.test(n);
        const valida = /throw|illegalargument|if\s*\(/.test(n);
        return [
            { req: 'clase', ok: clase, em: clase ? 'sí' : '—', falta: 'declarar «class Calculadora»' },
            { req: 'firmas', ok: firmas >= 2 || varargs, em: varargs ? 'varargs' : `${Math.min(firmas, 2)}/2`, falta: 'dos firmas sumar o un int... valores' },
            { req: 'valida', ok: valida, em: valida ? 'sí' : '—', falta: 'una validación (throw / IllegalArgumentException)' }
        ];
    }
    function pintarControl() {
        medirM1().forEach(c => {
            const li = $(`[data-control] [data-req="${c.req}"]`);
            li.classList.toggle('cumple', c.ok);
            $('em', li).textContent = c.em;
        });
    }
    function revisarM1(boton) {
        const faltan = medirM1().filter(c => !c.ok);
        pintarControl();
        if (!faltan.length) {
            const nueva = completarMision('m1', 'calculista', 40, boton);
            retro('m1', true, nueva ? '¡Misión completada! Tu calculadora es flexible y segura.' : '¡Flexible! Ya habías completado esta misión.');
        } else {
            retro('m1', false, 'Te falta: ' + faltan.map(c => c.falta).join(' · ') + '.');
        }
    }
    document.addEventListener('input', e => { if (e.target.hasAttribute('data-calc')) pintarControl(); });

    /* =====================================================
       MISIÓN 2 · Coro animal
       ===================================================== */
    function medirM2() {
        const t = $('[data-coro]').value, n = norm(t);
        const animal = /class\s+animal\b/.test(n) && /hablar\s*\(/.test(n);
        const subs = (n.match(/class\s+[a-z][a-z0-9_]*\s+extends\s+animal/g) || []).length;
        const overrides = (n.match(/@override/g) || []).length;
        return [
            { req: 'animal', ok: animal, em: animal ? 'sí' : '—', falta: 'class Animal con hablar()' },
            { req: 'sub', ok: subs >= 3, em: `${Math.min(subs, 3)}/3`, falta: 'Perro, Gato y Vaca extends Animal' },
            { req: 'override', ok: overrides >= 3, em: `${Math.min(overrides, 3)}/3`, falta: '@Override en las tres subclases' }
        ];
    }
    function pintarM2() {
        medirM2().forEach(c => {
            const li = $(`[data-control-m2] [data-req="${c.req}"]`);
            li.classList.toggle('cumple', c.ok);
            $('em', li).textContent = c.em;
        });
    }
    function revisarM2(boton) {
        const faltan = medirM2().filter(c => !c.ok);
        pintarM2();
        if (!faltan.length) {
            const nueva = completarMision('m2', 'director', 30, boton);
            retro('m2', true, nueva ? '¡Misión completada! Guau, miau, mu: cada animal habla a su manera.' : '¡El coro suena! Ya habías completado esta misión.');
        } else {
            retro('m2', false, 'Te falta: ' + faltan.map(c => c.falta).join(' · ') + '.');
        }
    }
    document.addEventListener('input', e => { if (e.target.hasAttribute('data-coro')) pintarM2(); });

    /* =====================================================
       EVALUACIÓN: 9 preguntas del original y una de UML (o5).
       La de nombres diferentes se practica en la misión 3.
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Qué ocurre con dos métodos calcular() de igual firma en una clase Java?',
          opciones: ['Se crea sobrecarga', 'Error de compilación', 'Se elige por orden', 'Se genera UML'],
          correcta: 1, bien: 'Correcto. La firma debe ser distinta; cambiar solo el retorno no basta.', mal: 'La firma debe ser distinta; cambiar solo el retorno no basta.', objetivo: 'o3' },
        { pregunta: '¿Qué permite ofrecer calcularFlete(kilos) y calcularFlete(kilos, municipio)?',
          opciones: ['Sobrecarga con delegación', 'Una subclase obligatoria', 'equals()', 'Una variable global'],
          correcta: 0, bien: 'Correcto. Una sobrecarga puede delegar en la otra con un valor habitual.', mal: 'Una sobrecarga puede delegar en la otra con un valor habitual.', objetivo: 'o3' },
        { pregunta: '¿Qué hace @Override?',
          opciones: ['Selecciona la sobrecarga', 'Pide al compilador verificar que el método sobrescribe o implementa uno heredado', 'Crea subclases', 'Reemplaza varargs'],
          correcta: 1, bien: 'Correcto. Detecta firmas incorrectas al intentar sobrescribir.', mal: 'Detecta firmas incorrectas al intentar sobrescribir.', objetivo: 'o4' },
        { pregunta: 'La resolución de una sobrecarga usa…',
          opciones: ['El nombre del objeto', 'Los tipos de los argumentos conocidos en compilación', 'Solo el tipo real del receptor', 'La cantidad de clases'],
          correcta: 1, bien: 'Correcto. La firma se selecciona en compilación; la sobreescritura de esa firma se despacha en ejecución.', mal: 'La firma se selecciona en compilación; la sobreescritura de esa firma se despacha en ejecución.', objetivo: 'o2' },
        { pregunta: '¿Cómo se suma una pareja de objetos Vector de una clase propia en Java?',
          opciones: ['Redefiniendo +', 'Redefiniendo ==', 'Con un método como sumar(Vector otro)', 'Con una anotación @Suma'],
          correcta: 2, bien: 'Correcto. Java no permite operadores propios; se utiliza un método explícito.', mal: 'Java no permite operadores propios; se utiliza un método explícito.', objetivo: 'o3' },
        { pregunta: '¿Qué caracteriza la sobreescritura?',
          opciones: ['Firmas distintas en una clase', 'Implementación propia de un método heredado', 'Muchos varargs', 'Dos nombres distintos'],
          correcta: 1, bien: 'Correcto. Una subclase especializa la operación base.', mal: 'Una subclase especializa la operación base.', objetivo: 'o1' },
        { pregunta: '¿Qué determina el método sobrescrito que se ejecuta?',
          opciones: ['El tipo real del receptor', 'El comentario', 'La cantidad de archivos', 'El nombre de la variable'],
          correcta: 0, bien: 'Correcto. Es despacho dinámico.', mal: 'Es despacho dinámico.', objetivo: 'o2' },
        { pregunta: 'Base.guardar(String ruta) y Sub.guardar(String ruta, String clave)…',
          opciones: ['Tienen la misma firma', 'Son sobrecarga, no sobreescritura', 'Eliminan el método heredado', 'Cambian solo el retorno'],
          correcta: 1, bien: 'Correcto. El parámetro adicional crea otra firma; @Override sobre ese método produciría un error.', mal: 'El parámetro adicional crea otra firma; @Override sobre ese método produciría un error.', objetivo: 'o4' },
        { pregunta: '¿Qué aporta super.enviar(texto) dentro de un override?',
          opciones: ['Copia toda la clase', 'Invoca la implementación heredada de enviar', 'Elimina la herencia', 'Crea un operador'],
          correcta: 1, bien: 'Correcto. Reutiliza el comportamiento base antes de especializarlo.', mal: 'Reutiliza el comportamiento base antes de especializarlo.', objetivo: 'o4' },
        { pregunta: 'En un diagrama UML, la caja de Perro repite + hablar(): String, que ya está en Animal, su superclase. ¿Qué representa?',
          opciones: ['Sobrecarga', 'Sobreescritura', 'Composición', 'Una operación duplicada por error'],
          correcta: 1, bien: 'Correcto. La misma operación aparece de nuevo en la subclase porque esta la redefine.', mal: 'Compara la firma en las dos cajas: es la misma y Perro hereda de Animal.', objetivo: 'o5' }
    ];

    function alClic(b) {
        if (b.dataset.comp !== undefined) return responderPregunta(b);
        if (b.dataset.pis !== undefined) return verPis(b);
        if (b.dataset.sob !== undefined) return verSob(b);
        if (b.dataset.ove !== undefined) return verOve(b);
        if (b.dataset.eqo !== undefined) return verEqo(b);
        if (b.dataset.rad !== undefined) return verRad(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.codigo', slide), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: 'back.out(1.6)', delay: .2, clearProps: 'transform' }))
        },
        acciones: {
            'mostrar-run': mostrarRun,
            'mostrar-reset': mostrarReset,
            'revisar-m1': revisarM1,
            'revisar-m2': revisarM2
        },
        alIniciar: pintarPreguntas,
        alClic,
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Sobrecarga y sobreescritura dominadas.' }
        }
    });
})();
