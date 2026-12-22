/* =========================================================
   OVA Clases, objetos, atributos, métodos y constructores
   Familia Laboratorio de código (POO, unidad 1). Migrado del
   formato anterior. El motor común (comun/motor.js) se encarga de
   la navegación, el modo celular, el progreso, las insignias, las
   misiones por casos (1 y 2) y la evaluación. Aquí va solo lo
   propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-clases-objetos-constructores-v1',
        xpMax: 160,                                  // misiones 30+40+30 y 6 descubrimientos de 10
        descubrimientos: ['plano', 'anatomia', 'miembros', 'nacimiento', 'referencias', 'caso'],
        iconoDescubrimientos: 'search',
        colores: ['#22c55e', '#fbbf24', '#16a34a', '#f59e0b', '#86efac']
    });
    const { MOVIMIENTO, $, $$, descubrir, completarMision, retro, registrar } = ova;

    /* Botones «lente» → ficha con código */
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
        plano: { p: 'La bicicleta verde y la roja salen de la misma clase. ¿Qué comparten?',
            ops: ['El mismo color', 'El mismo objeto en memoria', 'Los mismos atributos y métodos'], ok: 2,
            bien: 'Sí: comparten la estructura; los valores son de cada objeto.',
            mal: 'La clase es el plano. ¿Qué define un plano: los valores o la estructura?' },
        anatomia: { p: 'Dos bicicletas son rojas y van a la misma velocidad. ¿Qué permite distinguirlas?',
            ops: ['Su estado', 'Su identidad', 'Su comportamiento'], ok: 1,
            bien: 'Sí: aunque sus datos coincidan, cada una es un objeto distinto.',
            mal: 'Sus valores son iguales y hacen lo mismo. ¿Qué rasgo queda?' },
        miembros: { p: 'Quieres contar cuántos libros se han creado en total. ¿Qué miembro usas?',
            ops: ['Un dato de clase (<code>static</code>)', 'Un dato de instancia', 'Un parámetro'], ok: 0,
            bien: 'Sí: el contador es uno solo y lo comparten todas las instancias.',
            mal: 'Si cada libro tuviera su propio contador, ¿sabrías el total?' },
        nacimiento: { p: 'En <code>Libro a = new Libro("1984");</code>, ¿qué parte crea el objeto?',
            ops: ['<code>Libro a</code>', 'El nombre <code>a</code>', '<code>new Libro("1984")</code>'], ok: 2,
            bien: 'Sí: <code>new</code> crea la instancia y el constructor la inicializa.',
            mal: '<code>Libro a</code> solo declara una referencia. ¿Qué palabra reserva el objeto?' },
        caso: { p: 'El restaurante quiere guardar la hora de entrega de cada pedido. ¿Cómo la modelas?',
            ops: ['Como un método <code>entregar()</code>', 'Como un atributo de Pedido', 'Como una clase por cada pedido'], ok: 1,
            bien: 'Sí: es un dato que cada pedido recuerda.',
            mal: 'La hora no es una acción ni un tipo nuevo: es un dato del pedido.' }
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
       CONTENIDO
       ===================================================== */
    const REL = [
        { t: 'La clase', x: 'Reúne una descripción de datos y operaciones relacionadas: un tipo creado por el programador que establece qué tendrán en común sus instancias.',
          c: 'class Bicicleta {\n  String color;\n  int velocidad;\n  void acelerar() {…}\n  void frenar() {…}\n}' },
        { t: 'El objeto', x: 'Cada instancia tiene identidad y su propio estado: una puede ser verde y rápida mientras otra es roja y está detenida.',
          c: 'Bicicleta a = new Bicicleta();\nBicicleta b = new Bicicleta();\na.color = "verde";\nb.color = "roja";\n// cada objeto guarda su color' }
    ];
    const verRel = grupoTocable('rel', REL, 'plano');

    const ANATOMIA = [
        { t: 'Identidad', x: 'Permite distinguir una instancia de otra, incluso si sus datos coinciden.',
          c: 'miBici != tuBici\n// aunque ambas sean rojas' },
        { t: 'Estado', x: 'Conjunto de valores actuales almacenados en sus campos.',
          c: 'color = "verde"\nvelocidad = 12' },
        { t: 'Comportamiento', x: 'Operaciones que puede ejecutar y que quizá cambian su estado.',
          c: 'acelerar(); frenar();' }
    ];
    const verAna = grupoTocable('ana', ANATOMIA, 'anatomia');

    const MIEMBROS = [
        { t: 'Dato de instancia', x: 'Pertenece a cada objeto: cada libro conserva su propio título.',
          c: 'libro1.titulo != libro2.titulo' },
        { t: 'Dato de clase (static)', x: 'Se comparte entre todas las instancias.',
          c: 'static int totalCreados;\nLibro.totalCreados' },
        { t: 'Método', x: 'Tiene nombre, cero o más parámetros, un cuerpo y un tipo de retorno; void indica que no devuelve valor.',
          c: 'void prestar() {…}\ndouble calcularMulta(int dias) {…}' },
        { t: 'Parámetro y retorno', x: 'El parámetro es el dato que entra; el retorno, el resultado que sale; el efecto, el cambio que puede producir.',
          c: 'calcularMulta(3)\n// entra 3, sale el valor' }
    ];
    const verMiem = grupoTocable('miem', MIEMBROS, 'miembros');

    const ETAPAS = [
        { t: '1. Declarar', x: 'Se define una referencia; todavía no existe el objeto.', c: 'Libro a;' },
        { t: '2. Instanciar', x: 'new reserva el objeto en memoria.', c: 'a = new Libro("1984");' },
        { t: '3. Inicializar', x: 'El constructor asigna los valores iniciales.', c: 'public Libro(String t) {\n  this.titulo = t;\n}' },
        { t: '4. Usar', x: 'La referencia invoca los métodos del objeto.', c: 'System.out.println(\n  a.consultarTitulo());' }
    ];
    const verEtapa = grupoTocable('etapa', ETAPAS, 'nacimiento');

    const CASO = [
        { t: 'Tipos posibles', x: 'Cliente, Pedido, Restaurante y Repartidor: los sustantivos centrales del dominio.' },
        { t: 'Instancias', x: '«Pedido #501» y «Restaurante La Esquina»: ejemplares concretos con identidad propia.' },
        { t: 'Estado del Pedido', x: 'dirección, total y estado: los datos que cada pedido recuerda.' },
        { t: 'Operaciones', x: 'agregarProducto(), calcularTotal() y confirmar(): las acciones del pedido.' }
    ];
    const verCaso = grupoTocable('caso', CASO, 'caso');

    /* ---------- Referencias: ejecutar la traza ---------- */
    let refCorri = false;
    function refRun(boton) {
        if (refCorri) return;
        refCorri = true;
        const consola = $('[data-ref-consola]');
        const lineas = [
            '&gt; libroA = new Libro("1984")  <span class="cm">// objeto #1</span>',
            '&gt; libroB = libroA           <span class="cm">// misma referencia</span>',
            '&gt; libroB.cambiarTitulo("Rebelión…")',
            '&gt; libroA.consultarTitulo() → <b>Rebelión en la granja</b>',
            '<span class="cm">-- Ambas variables llegan al mismo objeto.</span>'
        ];
        lineas.forEach((l, k) => setTimeout(() => {
            const d = document.createElement('div');
            d.innerHTML = l;
            consola.appendChild(d);
            consola.scrollTop = consola.scrollHeight;
            if (MOVIMIENTO) gsap.fromTo(d, { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: .3 });
            if (k === lineas.length - 1) descubrir('referencias', boton);
        }, MOVIMIENTO ? k * 450 : 0));
    }
    function refReset() { $('[data-ref-consola]').innerHTML = ''; refCorri = false; }

    /* =====================================================
       MISIÓN 3 · Diseña la clase Libro
       ===================================================== */
    const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    /* Recorre la clase Libro y separa lo que está directamente en ella (no dentro
       de los métodos): campos terminados en ; y cabeceras seguidas de {. */
    function leerClase(n) {
        n = n.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, ' ').replace(/"(?:\\.|[^"\\\n])*"/g, '""');
        const MOD = '(?:@\\w+\\s+)*(?:(?:public|private|protected|static|final|abstract)\\s+)*(?!(?:public|private|protected|static|final|abstract)\\b)';
        const CAMPO = new RegExp(`^${MOD}[a-z_][\\w.]*(?:\\s*\\[\\s*\\])*\\s+[a-z_]\\w*(?:\\s*,\\s*[a-z_]\\w*)*$`);
        const METODO = new RegExp(`^${MOD}[a-z_][\\w.]*(?:\\s*\\[\\s*\\])*\\s+[a-z_]\\w*\\s*\\(\\)(?:\\s*throws\\s.*)?$`);
        const CTOR = new RegExp(`^${MOD}libro\\s*\\(\\)(?:\\s*throws\\s.*)?$`);
        const limpiar = s => s.replace(/<[^<>;]*>/g, '').replace(/<[^<>;]*>/g, '').replace(/\([^()]*\)/g, '()').replace(/\s+/g, ' ').trim();
        const r = { clase: false, atributos: 0, metodos: 0, ctor: false, cerrada: false };
        const ini = n.search(/\bclass\s+libro\b[^{;]*\{/);
        r.clase = /\bclass\s+libro\b/.test(n);
        if (ini < 0) return r;
        let prof = 0, parte = '';
        for (const ch of n.slice(ini)) {
            if (ch === '{') {
                if (prof === 1 && !/=\s*$/.test(parte)) {
                    const c = limpiar(parte);
                    if (CTOR.test(c)) r.ctor = true; else if (METODO.test(c)) r.metodos++;
                    parte = '';
                } else if (prof === 0) parte = '';
                prof++;
            } else if (ch === '}') {
                if (--prof === 0) { r.cerrada = true; break; }
            } else if (prof === 1 && ch === ';') {
                const c = limpiar(parte).replace(/\s*=[^,]*/g, '');
                if (CAMPO.test(c)) r.atributos += c.split(',').length;
                parte = '';
            } else if (prof <= 1) parte += ch;
        }
        return r;
    }
    function medirM3() {
        const { clase, atributos, metodos, ctor, cerrada } = leerClase(norm($('[data-clase]').value));
        const llaves = cerrada ? '' : ' (revisa también que cada { tenga su })';
        return [
            { req: 'clase', ok: clase, em: clase ? 'sí' : '—', falta: 'declarar «class Libro»' },
            { req: 'atributos', ok: atributos >= 4, em: `${Math.min(atributos, 4)}/4`, falta: '4 atributos con tipo y nombre (private String titulo;)' },
            { req: 'metodos', ok: metodos >= 3, em: `${Math.min(metodos, 3)}/3`, falta: '3 métodos con tipo de retorno, paréntesis y cuerpo (void prestar() {…})' + llaves },
            { req: 'ctor', ok: ctor, em: ctor ? 'sí' : '—', falta: 'un constructor Libro(…) {…}' }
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
            const nueva = completarMision('m3', 'diseniador', 30, boton);
            retro('m3', true, nueva ? '¡Misión completada! Tu clase Libro tiene atributos, métodos y constructor.' : '¡Todo en orden! Ya habías completado esta misión.');
        } else {
            retro('m3', false, 'Te falta: ' + faltan.map(c => c.falta).join(' · ') + '.');
        }
    }
    document.addEventListener('input', e => { if (e.target.hasAttribute('data-clase')) pintarControl(); });

    /* =====================================================
       EVALUACIÓN: las 10 preguntas del original contrarreloj
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Qué relación existe entre una clase y un objeto?',
          opciones: ['La clase es una instancia', 'El objeto es una instancia de la clase', 'Son exactamente lo mismo', 'El objeto contiene todas las clases'],
          correcta: 1, bien: 'Correcto. La clase define la estructura; el objeto es una instancia concreta.', mal: 'La clase es el tipo; el objeto, la instancia.', objetivo: 'o2' },
        { pregunta: '¿Dónde se almacena el estado de un objeto?',
          opciones: ['En sus atributos', 'Solo en sus comentarios', 'En el nombre de la clase', 'En los paréntesis'],
          correcta: 0, bien: 'Correcto. Los atributos o campos contienen los valores actuales.', mal: 'El estado vive en los atributos del objeto.', objetivo: 'o1' },
        { pregunta: '¿Qué expresa principalmente un método?',
          opciones: ['Identidad', 'Comportamiento', 'Color del editor', 'Nombre del archivo'],
          correcta: 1, bien: 'Correcto. Los métodos representan operaciones del objeto.', mal: 'Un método expresa comportamiento: lo que el objeto hace.', objetivo: 'o1' },
        { pregunta: '¿Para qué sirve un constructor?',
          opciones: ['Para eliminar la clase', 'Para inicializar una nueva instancia', 'Para imprimir todos los métodos', 'Para convertir atributos en clases'],
          correcta: 1, bien: 'Correcto. El constructor prepara el estado inicial.', mal: 'El constructor inicializa la instancia recién creada.', objetivo: 'o1' },
        { pregunta: '¿Cuál nombre representa mejor un método?',
          opciones: ['precio', 'verde', 'calcularTotal()', 'Pedido'],
          correcta: 2, bien: 'Correcto. Un método suele nombrar una acción.', mal: 'Las acciones llevan verbo y paréntesis: calcularTotal().', objetivo: 'o1' },
        { pregunta: '¿Qué ocurre al declarar una referencia sin instanciar?',
          opciones: ['Ya existe un objeto completo', 'Todavía no se ha creado el objeto', 'Se ejecutan todos los métodos', 'Se crea una clase nueva'],
          correcta: 1, bien: 'Correcto. Declarar la referencia y crear la instancia son etapas distintas.', mal: 'Declarar solo crea la referencia; new crea el objeto.', objetivo: 'o2' },
        { pregunta: '¿Qué miembro debería compartirse entre todas las instancias?',
          opciones: ['El título de cada libro', 'El estado de cada pedido', 'Un contador total de objetos creados', 'El nombre de cada mascota'],
          correcta: 2, bien: 'Correcto. Un contador compartido puede ser miembro de clase (static).', mal: 'Lo compartido por todas las instancias es un dato de clase (static).', objetivo: 'o1' },
        { pregunta: 'Dos referencias apuntan al mismo objeto. Si una cambia su estado, ¿qué observa la otra?',
          opciones: ['El estado anterior para siempre', 'El mismo cambio', 'Un objeto nuevo', 'Un error obligatorio'],
          correcta: 1, bien: 'Correcto. Ambas referencias permiten llegar a la misma identidad.', mal: 'Dos referencias a la misma identidad ven los mismos cambios.', objetivo: 'o2' },
        { pregunta: 'En calcularTotal(subtotal), subtotal funciona como…',
          opciones: ['Clase', 'Parámetro', 'Constructor', 'Referencia nula'],
          correcta: 1, bien: 'Correcto. Un parámetro transporta información hacia el método.', mal: 'Entre paréntesis van los parámetros que entran al método.', objetivo: 'o1' },
        { pregunta: '¿Cuál modelo es más coherente para domicilios?',
          opciones: ['Clase Pedido; atributo total; método confirmar()', 'Clase confirmar; objeto total; método Pedido', 'Atributo Restaurante; clase direccion', 'Una clase distinta para cada pedido'],
          correcta: 0, bien: 'Correcto. El sustantivo central es la clase, sus datos son atributos y sus acciones son métodos.', mal: 'Sustantivo → clase · dato → atributo · acción → método.', objetivo: 'o3' }
    ];

    function alClic(b) {
        if (b.dataset.comprobar !== undefined) return comprobar(b);
        if (b.dataset.rel !== undefined) return verRel(b);
        if (b.dataset.ana !== undefined) return verAna(b);
        if (b.dataset.miem !== undefined) return verMiem(b);
        if (b.dataset.etapa !== undefined) return verEtapa(b);
        if (b.dataset.caso !== undefined) return verCaso(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.codigo', slide), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: 'back.out(1.6)', delay: .2, clearProps: 'transform' }))
        },
        acciones: {
            'ref-run': refRun,
            'ref-reset': refReset,
            'revisar-m3': revisarM3
        },
        alClic,
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Clases, objetos, atributos, métodos y constructores dominados.' }
        }
    });
})();
