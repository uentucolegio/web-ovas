/* =========================================================
   OVA Herencia y reutilización de código
   Familia Laboratorio de código (POO, unidad 2). Migrado del
   formato anterior. El motor común (comun/motor.js) se encarga de
   la navegación, el modo celular, el progreso, las insignias, las
   misiones por casos (1 y 3) y la evaluación. Aquí va solo lo
   propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-herencia-reutilizacion-v1',
        xpMax: 150,                                  // misiones 30+40+20 y 6 descubrimientos de 10
        descubrimientos: ['movimientos', 'filtro', 'super', 'abstractas', 'alarmas', 'simulador'],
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
            if (vistos.size === datos.length) descubrir(descId, b);
        };
    }

    /* =====================================================
       CONTENIDO
       ===================================================== */
    const MOV = [
        { t: 'Generalizar', x: 'Sube en el árbol: descubre un concepto común. Bicicleta y patineta pueden generalizarse como Vehículo.',
          c: 'Bicicleta ─┐\nPatineta  ─┴─▷ Vehiculo' },
        { t: 'Especializar', x: 'Baja en el árbol: conserva el contrato y agrega detalles. Bicicleta incorpora cambios.',
          c: 'class Bicicleta\n    extends Vehiculo {\n  int cambios;\n}' },
        { t: 'Sustituir', x: 'Una subclase debe funcionar donde se espera la superclase, sin sorpresas ni reglas rotas.',
          c: 'Persona p = new Estudiante();\n// ¿es un? ✔' }
    ];
    const verMov = grupoTocable('mov', MOV, 'movimientos');

    const FILTRO = [
        { t: 'Herencia: «es un»', x: 'Subtipo real, jerarquía estable, la subclase respeta el contrato. Estudiante es Persona.',
          c: 'class Estudiante\n    extends Persona' },
        { t: 'Composición: «tiene un»', x: 'Colaborador intercambiable, el objeto delega. Auto tiene Motor.',
          c: 'class Auto {\n  private Motor motor;\n}' }
    ];
    const verFil = grupoTocable('fil', FILTRO, 'filtro');

    const SUPER = [
        { t: 'super(nombre)', x: 'Invoca el constructor de la superclase: la inicialización común vive en un solo lugar.',
          c: 'Estudiante(String n, String f) {\n  super(n);      // constructor base\n  this.ficha = f;\n}' },
        { t: 'super.metodo()', x: 'Llama la implementación heredada y la especializa.',
          c: '@Override\nString presentarse() {\n  return super.presentarse()\n      + " y estudio en " + ficha;\n}' },
        { t: '@Override', x: 'El compilador comprueba que el método sobrescribe o implementa uno heredado: si la firma no corresponde, avisa.',
          c: '@Override  // sin esto un typo\n             // pasa inadvertido\nString presentarse() {…}' }
    ];
    const verSup = grupoTocable('sup', SUPER, 'super');

    const ABS = [
        { t: 'Clase abstract', x: 'Puede incluir operaciones abstract sin cuerpo: la subclase debe implementarlas o declararse abstracta.',
          c: 'abstract class Figura {\n  abstract double area();\n  void nombrar() {…} // sí se\n                     // reutiliza\n}' },
        { t: 'extends + implements', x: 'Java permite extender una sola clase e implementar varias interfaces.',
          c: 'class C extends A\n        implements B, D {…}' },
        { t: 'Conflicto default', x: 'Si dos interfaces aportan métodos default incompatibles, la clase debe resolverlo sobrescribiendo el método.',
          c: '@Override\npublic void mover() {\n  B.super.mover();\n}' }
    ];
    const verAbs = grupoTocable('abs', ABS, 'abstractas');

    const ALARMAS = [
        { t: '✘ Cuadrado ⊂ Rectángulo', x: 'Puede romper expectativas si el cliente cambia ancho y alto por separado: un cuadrado no tolera eso.' },
        { t: '✘ Heredar por dos métodos', x: 'Heredar solo para reutilizar crea una relación conceptual falsa: usa composición.' },
        { t: '✘ Override que lanza «no soportado»', x: 'Una subclase que rechaza una capacidad prometida rompe la sustitución.' },
        { t: '✘ Árboles profundos', x: 'Un cambio arriba viaja por muchas clases; jerarquías bajas son más mantenibles.' }
    ];
    const verAla = grupoTocable('ala', ALARMAS, 'alarmas');

    /* ---------- Simulador de saludar ---------- */
    let saludoCorri = false;
    function saludoRun(boton) {
        if (saludoCorri) return;
        saludoCorri = true;
        const consola = $('[data-saludo-consola]');
        const lineas = [
            '&gt; new Estudiante("Ana")',
            '&gt; est.saludar()',
            '  super.saludar() → <span class="cm">"Hola"</span> <span class="cm">// heredado de Persona</span>',
            '  + ", soy estudiante"        <span class="cm">// parte propia</span>',
            '<b>"Hola, soy estudiante"</b>'
        ];
        lineas.forEach((l, k) => setTimeout(() => {
            const d = document.createElement('div');
            d.innerHTML = l;
            consola.appendChild(d);
            consola.scrollTop = consola.scrollHeight;
            if (MOVIMIENTO) gsap.fromTo(d, { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: .3 });
            if (k === lineas.length - 1) descubrir('simulador', boton);
        }, MOVIMIENTO ? k * 500 : 0));
    }
    function saludoReset() { $('[data-saludo-consola]').innerHTML = ''; saludoCorri = false; }

    /* =====================================================
       MISIÓN 2 · Nómina sin duplicación
       ===================================================== */
    const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    function medirM2() {
        const t = $('[data-nomina]').value, n = norm(t);
        const subs = (n.match(/class\s+[a-z][a-z0-9_]*\s+extends\s+empleado/g) || []);
        const sup = (n.match(/super\s*\(\s*nombre\s*\)/g) || []).length;
        return [
            { req: 'sub1', ok: subs.length >= 1, em: subs.length >= 1 ? 'sí' : '—', falta: 'una subclase «class X extends Empleado»' },
            { req: 'sub2', ok: subs.length >= 2, em: `${Math.min(subs.length, 2)}/2`, falta: 'una segunda subclase con extends Empleado' },
            { req: 'super1', ok: sup >= 1, em: sup >= 1 ? 'sí' : '—', falta: 'super(nombre) en el primer constructor' },
            { req: 'super2', ok: sup >= 2, em: `${Math.min(sup, 2)}/2`, falta: 'super(nombre) en el segundo constructor' }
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
        const faltan = medirM2().filter(c => !c.ok);
        pintarControl();
        if (!faltan.length) {
            const nueva = completarMision('m2', 'reutilizador', 40, boton);
            retro('m2', true, nueva ? '¡Misión completada! Dos subclases reutilizan el constructor con super(nombre).' : '¡Nómina sin duplicación! Ya habías completado esta misión.');
        } else {
            retro('m2', false, 'Te falta: ' + faltan.map(c => c.falta).join(' · ') + '.');
        }
    }
    document.addEventListener('input', e => { if (e.target.hasAttribute('data-nomina')) pintarControl(); });

    /* =====================================================
       EVALUACIÓN: las 10 preguntas del original
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Qué relación lógica justifica herencia?',
          opciones: ['usa un', 'es un', 'tiene un', 'conoce un'],
          correcta: 1, bien: 'Correcto. Herencia modela un subtipo: «es un».', mal: 'Herencia modela un subtipo: «es un».', objetivo: 'o1' },
        { pregunta: '¿Cuál clase es más general?',
          opciones: ['Subclase', 'Clase derivada', 'Superclase', 'Instancia'],
          correcta: 2, bien: 'Correcto. La superclase concentra el concepto general.', mal: 'La superclase concentra el concepto general.', objetivo: 'o2' },
        { pregunta: 'En UML, el triángulo vacío apunta…',
          opciones: ['a la superclase', 'a la subclase', 'al atributo', 'al constructor'],
          correcta: 0, bien: 'Correcto. El símbolo apunta hacia lo general.', mal: 'El símbolo apunta hacia lo general.', objetivo: 'o2' },
        { pregunta: '¿Qué logra super(nombre) dentro de un constructor?',
          opciones: ['Borra el constructor base', 'Invoca un constructor de la superclase', 'Copia una clase', 'Crea herencia múltiple de clases'],
          correcta: 1, bien: 'Correcto. Inicializa la parte heredada mediante el constructor de la superclase.', mal: 'Inicializa la parte heredada mediante el constructor de la superclase.', objetivo: 'o3' },
        { pregunta: '¿Qué es redefinir un método?',
          opciones: ['Renombrarlo', 'Dar en la subclase una implementación compatible', 'Convertirlo en atributo', 'Duplicar la clase'],
          correcta: 1, bien: 'Correcto. Override especializa un comportamiento heredado.', mal: 'Override especializa un comportamiento heredado.', objetivo: 'o3' },
        { pregunta: 'Una subclase no implementa un método abstract heredado. ¿Qué necesita para compilar?',
          opciones: ['Instanciarse normalmente', 'Declararse abstracta', 'Retornar null siempre', 'Perder la herencia'],
          correcta: 1, bien: 'Correcto. Debe declararse abstracta o implementar los métodos abstractos pendientes.', mal: 'Debe declararse abstracta o implementar los métodos abstractos pendientes.', objetivo: 'o3' },
        { pregunta: '¿Qué comprueba @Override?',
          opciones: ['Que el método sobrescribe o implementa uno heredado', 'La memoria usada', 'La cantidad de objetos', 'La visibilidad UML'],
          correcta: 0, bien: 'Correcto. El compilador detecta si la firma no corresponde a un método heredado.', mal: 'El compilador detecta si la firma no corresponde a un método heredado.', objetivo: 'o3' },
        { pregunta: '¿Qué diseño representa «Auto tiene Motor»?',
          opciones: ['Herencia', 'Composición', 'Override', 'Generalización'],
          correcta: 1, bien: 'Correcto. Motor es colaborador del Auto, no un subtipo.', mal: 'Motor es colaborador del Auto, no un subtipo.', objetivo: 'o1' },
        { pregunta: '¿Cuál caso viola sustitución?',
          opciones: ['Ave.volar y Pinguino.volar lanza error', 'Empleado y Gerente conservan calcularPago', 'Figura y Circulo implementan area', 'Persona y Estudiante conservan nombre'],
          correcta: 0, bien: 'Correcto. La subclase no cumple una capacidad prometida.', mal: 'La subclase no cumple una capacidad prometida.', objetivo: 'o2' },
        { pregunta: 'Una app permite cambiar el medio de notificación entre correo, SMS y chat sin modificar Usuario. ¿Qué diseño es más flexible?',
          opciones: ['Usuario hereda de cada medio', 'Usuario compone un notificador intercambiable', 'Cada medio hereda de Usuario', 'Se duplican los métodos en Usuario'],
          correcta: 1, bien: 'Correcto. Componer el colaborador permite cambiar la capacidad sin alterar la identidad.', mal: 'Componer el colaborador permite cambiar la capacidad sin alterar la identidad.', objetivo: 'o3' }
    ];

    function alClic(b) {
        if (b.dataset.mov !== undefined) return verMov(b);
        if (b.dataset.fil !== undefined) return verFil(b);
        if (b.dataset.sup !== undefined) return verSup(b);
        if (b.dataset.abs !== undefined) return verAbs(b);
        if (b.dataset.ala !== undefined) return verAla(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.codigo', slide), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: 'back.out(1.6)', delay: .2, clearProps: 'transform' }))
        },
        acciones: {
            'saludo-run': saludoRun,
            'saludo-reset': saludoReset,
            'revisar-m2': revisarM2
        },
        alClic,
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Herencia y reutilización dominadas.' }
        }
    });
})();
