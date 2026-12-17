/* =========================================================
   OVA Polimorfismo e interfaces básicas
   Familia Laboratorio de código (POO, unidad 2). Migrado del
   formato anterior. El motor común (comun/motor.js) se encarga de
   la navegación, el modo celular, el progreso, las insignias, la
   misión por casos (1) y la evaluación. Aquí va solo lo propio.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-polimorfismo-interfaces-v1',
        xpMax: 150,                                  // misiones 30+40+20 y 6 descubrimientos de 10
        descubrimientos: ['mecanismos', 'contrato', 'abstracta', 'inyeccion', 'strategy', 'trampas'],
        iconoDescubrimientos: 'search',
        colores: ['#22c55e', '#fbbf24', '#16a34a', '#f59e0b', '#86efac']
    });
    const { $, $$, descubrir, completarMision, retro, registrar } = ova;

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
    const MEC = [
        { t: 'Clase abstracta', x: 'La subclase concreta debe implementar los métodos abstractos. Úsala cuando compartes familia y quizá código.',
          c: 'abstract class Figura {\n  abstract double area();\n}' },
        { t: 'Interfaz', x: 'Contrato entre clases de familias distintas; el compilador comprueba el cumplimiento.',
          c: 'interface Notificador {\n  void enviar(String msg);\n}' },
        { t: 'Método default', x: 'Implementación predeterminada dentro de la interfaz; la clase puede heredarla o resolverla.',
          c: 'interface Canal {\n  default void saludar() {\n    enviar("hola");\n  }\n}' }
    ];
    const verMec = grupoTocable('mec', MEC, 'mecanismos');

    const CON = [
        { t: 'La promesa', x: 'La interfaz declara qué se puede pedir; nada de cómo.',
          c: 'interface Notificador {\n  void enviar(String mensaje);\n}' },
        { t: 'El cumplimiento', x: 'La clase declara implements y resuelve cada operación con @Override.',
          c: 'class Correo implements\n        Notificador {\n  @Override\n  public void enviar(String m) {\n    // Email: + m\n  }\n}' },
        { t: 'El despacho', x: 'avisar() recibe la interfaz; en ejecución se llama al método del objeto real.',
          c: 'static void avisar(\n        Notificador canal) {\n  canal.enviar("Tu pedido salió");\n}' }
    ];
    const verCon = grupoTocable('con', CON, 'contrato');

    const FIG = [
        { t: 'abstract Figura', x: 'Declara area() sin cuerpo: contrato y posible estado compartido.',
          c: 'abstract class Figura {\n  public abstract\n      double area();\n}' },
        { t: 'Cuadrado extends Figura', x: 'La subclase concreta implementa la operación pendiente.',
          c: 'class Cuadrado extends Figura {\n  double lado;\n  public double area() {\n    return lado * lado;\n  }\n}' },
        { t: 'total(Figura[])', x: 'Un solo bucle invoca area(); cada objeto responde a su manera.',
          c: 'static double total(\n        Figura[] figuras) {\n  double s = 0;\n  for (Figura f : figuras)\n    s += f.area();\n  return s;\n}' }
    ];
    const verFig = grupoTocable('fig', FIG, 'abstracta');

    const INY = [
        { t: 'El canal entra por el constructor', x: 'Alerta no crea su Notificador: lo recibe desde afuera.',
          c: 'class Alerta {\n  private final\n      Notificador canal;\n  Alerta(Notificador canal) {\n    this.canal = canal;\n  }\n}' },
        { t: 'Producción', x: 'En la aplicación real se inyecta la implementación de verdad.',
          c: 'new Alerta(new Correo())\n    .confirmar();' },
        { t: 'Prueba', x: 'Un canal falso captura el mensaje sin enviar nada: pruebas sin efectos.',
          c: 'class CanalFalso\n        implements Notificador {\n  String ultimo;\n  public void enviar(String m) {\n    ultimo = m;\n  }\n}' }
    ];
    const verIny = grupoTocable('iny', INY, 'inyeccion');

    const STR = [
        { t: 'Contexto', x: 'Recibe una estrategia intercambiable y delega en ella.',
          c: 'class Envio {\n  Costo estrategia;\n  double costo() {\n    return estrategia.calcular();\n  }\n}' },
        { t: 'Algoritmos', x: 'Terrestre, aéreo o marítimo: cada uno cumple el mismo contrato a su manera.',
          c: 'interface Costo {\n  double calcular();\n}\nclass Terrestre\n     implements Costo {…}' },
        { t: 'Sin cadena de if', x: 'Una nueva estrategia no obliga a tocar el contexto: se conecta y ya.',
          c: '// antes: if (tipo == "aereo")\n// ahora: envio.estrategia =\n//        new Aereo();' }
    ];
    const verStr = grupoTocable('str', STR, 'strategy');

    const TRAMPAS = [
        { t: '✘ instanceof por clase', x: 'Ramificar por cada clase anula el beneficio polimórfico: envía el mensaje y deja que el objeto decida.' },
        { t: '✘ Interfaz gigante', x: 'Obliga a implementar operaciones inútiles; sepárala por capacidades (Imprimible, Escaneable…).' },
        { t: '✘ Solo coincidir nombres', x: 'La clase debe declarar o heredar la interfaz que implementa; tener el mismo nombre de método no basta.' },
        { t: '✘ @Override lo verifica todo', x: '@Override verifica la firma; las pruebas verifican que el comportamiento respete el contrato.' }
    ];
    const verTram = grupoTocable('tram', TRAMPAS, 'trampas');

    /* =====================================================
       MISIÓN 2 · Áreas con una llamada
       ===================================================== */
    const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    function medirM2() {
        const t = $('[data-figuras]').value, n = norm(t);
        const interfaz = /interface\s+figura\b/.test(n);
        const impl = (n.match(/implements\s+figura\b/g) || []).length;
        const areas = (n.match(/double\s+area\s*\(\s*\)/g) || []).length;
        const total = /total\s*\(\s*figura\[\]\s*figuras\s*\)/.test(n) && /for\s*\(/.test(n) && /\.area\s*\(\s*\)/.test(n);
        return [
            { req: 'interfaz', ok: interfaz, em: interfaz ? 'sí' : '—', falta: 'declarar «interface Figura»' },
            { req: 'impl', ok: impl >= 2, em: `${Math.min(impl, 2)}/2`, falta: 'dos clases con «implements Figura»' },
            { req: 'area', ok: areas >= 2, em: `${Math.min(areas, 2)}/2`, falta: 'dos métodos «double area()»' },
            { req: 'total', ok: total, em: total ? 'sí' : '—', falta: 'total(Figura[] figuras) con for y .area()' }
        ];
    }
    function pintarControl() {
        medirM2().forEach(c => {
            const li = $(`[data-control-m2] [data-req="${c.req}"]`);
            li.classList.toggle('cumple', c.ok);
            $('em', li).textContent = c.em;
        });
    }
    function revisarM2(boton) {
        const faltan = medirM2().filter(c => !c.ok);
        pintarControl();
        if (!faltan.length) {
            const nueva = completarMision('m2', 'geometra', 40, boton);
            retro('m2', true, nueva ? '¡Misión completada! Una interfaz, dos figuras y un total polimórfico.' : '¡Áreas dominadas! Ya habías completado esta misión.');
        } else {
            retro('m2', false, 'Te falta: ' + faltan.map(c => c.falta).join(' · ') + '.');
        }
    }
    document.addEventListener('input', e => { if (e.target.hasAttribute('data-figuras')) pintarControl(); });

    /* =====================================================
       MISIÓN 3 · Notificaciones desacopladas
       ===================================================== */
    function medirM3() {
        const t = $('[data-desacople]').value, n = norm(t), largo = t.trim().length;
        const canal = /inyec|constructor|parametro|recibe|pasa/.test(n);
        const correo = /correo|email/.test(n) && /mensaj|canal|chat|sms/.test(n);
        const contrato = /contrato|interfaz|notificador|no cambia|no se modifica|sin modificar|desacopl/.test(n);
        return [
            { req: 'canal', ok: canal && largo >= 50, em: canal ? 'sí' : '—', falta: 'dónde se recibe el canal' },
            { req: 'correo', ok: correo, em: correo ? 'sí' : '—', falta: 'mencionar correo y mensajería' },
            { req: 'contrato', ok: contrato && largo >= 50, em: contrato ? 'sí' : '—', falta: 'por qué la lógica no cambia' }
        ];
    }
    function pintarM3() {
        medirM3().forEach(c => {
            const li = $(`[data-control-m3] [data-req="${c.req}"]`);
            li.classList.toggle('cumple', c.ok);
            $('em', li).textContent = c.em;
        });
    }
    function revisarM3(boton) {
        const faltan = medirM3().filter(c => !c.ok);
        pintarM3();
        if (!faltan.length) {
            const nueva = completarMision('m3', 'conector', 20, boton);
            retro('m3', true, nueva ? '¡Misión completada! Explicaste la inyección de dependencias.' : '¡Desacoplado! Ya habías completado esta misión.');
        } else {
            retro('m3', false, 'Te falta: ' + faltan.map(c => c.falta).join(' · ') + '.');
        }
    }
    document.addEventListener('input', e => { if (e.target.hasAttribute('data-desacople')) pintarM3(); });

    /* =====================================================
       EVALUACIÓN: las 10 preguntas del original
       ===================================================== */
    const QUIZ = [
        { pregunta: 'Un método llama sonido() sobre referencias Animal que contienen Perro y Gato. ¿Quién decide la implementación ejecutada?',
          opciones: ['El método cliente', 'El tipo real del objeto', 'El nombre de la variable', 'El archivo importado'],
          correcta: 1, bien: 'Correcto. El despacho dinámico usa el objeto real.', mal: 'El despacho dinámico usa el objeto real.', objetivo: 'o3' },
        { pregunta: '¿Qué parte de un contrato describe lo garantizado al terminar?',
          opciones: ['Precondición', 'Postcondición', 'Comentario', 'Importación'],
          correcta: 1, bien: 'Correcto. La postcondición expresa el resultado garantizado.', mal: 'La postcondición expresa el resultado garantizado.', objetivo: 'o2' },
        { pregunta: '¿Qué diferencia a una interfaz de una clase abstracta en Java?',
          opciones: ['Solo admite números', 'Una clase puede implementar varias interfaces y extender una sola clase', 'No admite métodos', 'Obliga a usar variables globales'],
          correcta: 1, bien: 'Correcto. Las interfaces comparten contratos entre distintas familias de clases.', mal: 'Las interfaces comparten contratos entre distintas familias de clases.', objetivo: 'o2' },
        { pregunta: '¿Qué exige un método abstract heredado?',
          opciones: ['Ocultarlo', 'Implementarlo en una clase concreta o mantener la clase abstracta', 'Ejecutarlo dos veces', 'Crear un diagrama UML'],
          correcta: 1, bien: 'Correcto. Una clase concreta debe resolver todos los métodos abstractos pendientes.', mal: 'Una clase concreta debe resolver todos los métodos abstractos pendientes.', objetivo: 'o2' },
        { pregunta: '¿Qué representa realización en UML?',
          opciones: ['Línea discontinua con triángulo vacío hacia la interfaz', 'Rombo negro', 'Línea continua sin símbolo', 'Flecha hacia la clase concreta'],
          correcta: 0, bien: 'Correcto. La realización comunica cumplimiento de interfaz.', mal: 'La realización comunica cumplimiento de interfaz.', objetivo: 'o4' },
        { pregunta: '¿Cuál diseño respeta segregación de interfaces?',
          opciones: ['Una interfaz Dispositivo con 30 métodos', 'Interfaces pequeñas como Imprimible y Escaneable', 'Una clase global', 'Un método con 20 banderas'],
          correcta: 1, bien: 'Correcto. Cada cliente depende solo de capacidades necesarias.', mal: 'Cada cliente depende solo de capacidades necesarias.', objetivo: 'o1' },
        { pregunta: '¿Qué ocurre si dos interfaces aportan métodos default incompatibles con la misma firma?',
          opciones: ['El compilador elige al azar', 'La clase debe resolver el conflicto sobrescribiendo el método', 'Se elimina una interfaz', 'Se prohíbe instanceof'],
          correcta: 1, bien: 'Correcto. La clase debe definir una implementación explícita para resolver el conflicto.', mal: 'La clase debe definir una implementación explícita para resolver el conflicto.', objetivo: 'o2' },
        { pregunta: 'Servicio usa directamente EmailSMTP dentro de confirmar(). ¿Qué mejora el desacoplamiento?',
          opciones: ['Inyectar un Notificador', 'Agregar más if', 'Hacer global EmailSMTP', 'Duplicar confirmar()'],
          correcta: 0, bien: 'Correcto. La abstracción se recibe desde afuera.', mal: 'La abstracción se recibe desde afuera.', objetivo: 'o5' },
        { pregunta: '¿Qué estructura caracteriza Strategy?',
          opciones: ['Algoritmos intercambiables tras un contrato común', 'Una jerarquía sin métodos', 'Datos globales', 'Un único algoritmo fijo'],
          correcta: 0, bien: 'Correcto. El contexto delega en la estrategia elegida.', mal: 'El contexto delega en la estrategia elegida.', objetivo: 'o1' },
        { pregunta: 'Una nueva BilleteraDigital obliga a editar una cadena if tipoPago en Caja. ¿Qué rediseño conviene?',
          opciones: ['Agregar otro if siempre', 'Que Caja invoque pagar() sobre un MedioPago', 'Copiar Caja', 'Eliminar pagar()'],
          correcta: 1, bien: 'Correcto. El cliente estable depende del contrato y admite nuevas implementaciones.', mal: 'El cliente estable depende del contrato y admite nuevas implementaciones.', objetivo: 'o3' }
    ];

    function alClic(b) {
        if (b.dataset.mec !== undefined) return verMec(b);
        if (b.dataset.con !== undefined) return verCon(b);
        if (b.dataset.fig !== undefined) return verFig(b);
        if (b.dataset.iny !== undefined) return verIny(b);
        if (b.dataset.str !== undefined) return verStr(b);
        if (b.dataset.tram !== undefined) return verTram(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.codigo', slide), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: 'back.out(1.6)', delay: .2, clearProps: 'transform' }))
        },
        acciones: {
            'revisar-m2': revisarM2,
            'revisar-m3': revisarM3
        },
        alClic,
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Polimorfismo e interfaces dominados.' }
        }
    });
})();
