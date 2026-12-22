/* =========================================================
   OVA Abstracción y encapsulamiento
   Familia Laboratorio de código (POO, unidad 1). Migrado del
   formato anterior. El motor común (comun/motor.js) se encarga de
   la navegación, el modo celular, el progreso, las insignias, la
   misión por casos (Misión 1) y la evaluación. Aquí va solo lo
   propio de este OVA.
   ========================================================= */
(() => {
    'use strict';

    const ova = OVA.crear({
        clave: 'ova-abstraccion-encapsulamiento-v1',
        xpMax: 150,                                  // misiones 40+30 y 8 descubrimientos de 10
        descubrimientos: ['principios', 'contrato', 'juntas', 'cuenta', 'guardian', 'acceso', 'invariante', 'api'],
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
        principios: { p: 'En la clase <code>Paciente</code> dejas fuera el color del cabello porque no sirve para la cita. ¿Qué aplicaste?',
            ops: ['Encapsulamiento', 'Abstracción', 'Ninguno de los dos'], ok: 1,
            bien: 'Sí: elegiste solo lo relevante para el problema.',
            mal: 'No protegiste un dato: decidiste qué datos importan.' },
        contrato: { p: 'Otra clase necesita saber el precio de un producto. ¿Qué debe usar?',
            ops: ['El atributo <code>precio</code>', 'El código interno de Producto', '<code>consultarPrecio()</code>'], ok: 2,
            bien: 'Sí: es una operación de la interfaz pública.',
            mal: 'El estado y el código interno no se tocan desde afuera. ¿Qué parte sí está disponible?' },
        juntas: { p: 'Ya elegiste nombre, precio y stock para Producto. ¿Qué paso sigue?',
            ops: ['Hacer privados los campos y definir los métodos', 'Volver a analizar el problema', 'Hacer públicos los campos'], ok: 0,
            bien: 'Sí: después de abstraer, encapsulas.',
            mal: 'Elegir los datos fue abstraer. El paso siguiente los protege.' },
        cuenta: { p: 'El saldo es 50000 y alguien llama <code>retirar(80000)</code>. ¿Qué debe pasar?',
            ops: ['El saldo queda en -30000', 'La operación se rechaza y el saldo no cambia', 'El saldo queda en 0'], ok: 1,
            bien: 'Sí: la regla «saldo suficiente» se revisa antes de cambiar nada.',
            mal: 'Mira la tarjeta Reglas: ¿qué se comprueba antes de retirar?' },
        acceso: { p: 'Una subclase de otro paquete debe usar <code>validar()</code>, pero no cualquier código externo. ¿Qué modificador eliges?',
            ops: ['<code>private</code>', 'sin modificador', '<code>protected</code>'], ok: 2,
            bien: 'Sí: <code>protected</code> llega a las subclases de otros paquetes sin abrirse a todos.',
            mal: 'Busca el modificador que incluye subclases externas pero no a todo el mundo.' },
        api: { p: 'Un estudiante envía <code>{nombre, promedio}</code> para editar su perfil. ¿Qué hace un buen diseño?',
            ops: ['Actualiza el nombre e ignora el promedio', 'Guarda los dos campos', 'Esconde el promedio en la pantalla y guarda los dos'], ok: 0,
            bien: 'Sí: solo se aceptan los campos previstos.',
            mal: 'Esconder un campo en la pantalla no impide enviarlo. ¿Qué campos debería poder cambiar?' }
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
    const IDEAS = [
        { t: 'Abstracción', x: 'Selecciona solo las características relevantes para el problema: atributos, comportamientos y relaciones. La pregunta es «¿qué representa?».',
          c: '// ¿Qué representa un Producto?\n//  → nombre, precio, stock' },
        { t: 'Encapsulamiento', x: 'Protege el estado con una interfaz pública segura; oculta el estado y la implementación. La pregunta es «¿cómo protejo sus datos?».',
          c: '// ¿Cómo protejo el precio?\n//  → private + método validado' }
    ];
    const verIdea = grupoTocable('idea', IDEAS, 'principios');

    const CONTRATO = [
        { t: 'Estado', x: 'Los datos que describen al objeto en cada momento: nombre, precio, stock.',
          c: 'private String nombre;\nprivate double precio;\nprivate int stock;' },
        { t: 'Comportamiento', x: 'Las acciones que sabe hacer: vender, reponer, actualizar.',
          c: 'vender(3)\nreponer(10)\nactualizarPrecio(25000)' },
        { t: 'Interfaz pública', x: 'Las operaciones disponibles para colaborar con él: el contrato que otros pueden usar sin conocer la implementación interna.',
          c: 'public void vender(…)\npublic double consultarPrecio()' }
    ];
    const verCon = grupoTocable('con', CONTRATO, 'contrato');

    const PASOS = [
        { t: '1. Analiza', x: 'Identifica el problema y su dominio.', c: '«Llevar el inventario de una\n tienda de queso costeño en\n Ciénaga de Oro»' },
        { t: '2. Abstrae', x: 'Elige los datos y acciones relevantes; lo demás sobra.', c: 'nombre, precio, stock\nvender, reponer' },
        { t: '3. Encapsula', x: 'Protege el estado y define por dónde se entra.', c: 'private int stock;\npublic void vender(int n)' },
        { t: '4. Valida', x: 'Impide estados incorrectos dentro del método: las reglas viven en un solo lugar.', c: 'if (n <= 0 || n > stock)\n  throw …' }
    ];
    const verPaso = grupoTocable('paso', PASOS, 'juntas');

    const CUENTA = [
        { t: 'Abstracción', x: 'Saldo, titular, depositar y retirar: solo lo relevante para el propósito.',
          c: 'saldo, titular\ndepositar(), retirar()' },
        { t: 'Estado privado', x: 'El saldo no se modifica desde afuera.',
          c: 'private double saldo;' },
        { t: 'Interfaz pública', x: 'depositar(valor) y retirar(valor): únicas entradas autorizadas.',
          c: 'public void depositar(double v)\npublic void retirar(double v)' },
        { t: 'Reglas', x: 'Valor positivo y saldo suficiente antes de cambiar nada.',
          c: 'if (v <= 0) throw …\nif (v > saldo) throw …' }
    ];
    const verCuenta = grupoTocable('cuenta', CUENTA, 'cuenta');

    const ACCESO = [
        { t: 'public', x: 'Visible para todo el mundo: clase, paquete, subclases y cualquier código.',
          c: 'public → clase ✔ paquete ✔\n          subclase ✔ todos ✔' },
        { t: 'protected', x: 'Visible en la clase, el paquete y las subclases externas.',
          c: 'protected → clase ✔ paquete ✔\n            subclase ✔ todos ✘' },
        { t: 'Sin modificador', x: 'Solo clase y paquete (acceso de paquete).',
          c: 'package → clase ✔ paquete ✔\n          subclase ✘ todos ✘' },
        { t: 'private', x: 'Solo la misma clase: el nivel más restrictivo. Ideal para el estado.',
          c: 'private → clase ✔ paquete ✘\n          subclase ✘ todos ✘' }
    ];
    const verAcc = grupoTocable('acc', ACCESO, 'acceso');

    const API = [
        { t: 'Copia indiscriminada', x: 'Acepta un rol enviado por el cliente: podría recibir rol "admin".',
          c: '// ¡inseguro!\nusuario.setRol(body.get("rol"));' },
        { t: 'Lista permitida', x: 'Solo modifica los campos previstos mediante operaciones específicas.',
          c: 'usuario.cambiarPerfil(\n  body.get("nombre"),\n  body.get("ciudad"));' }
    ];
    const verApi = grupoTocable('api', API, 'api');

    /* ---------- Guardián de datos: simulador de precio ---------- */
    let guardianOk = false;
    function precioRun() {
        const input = $('[data-precio-valor]');
        const consola = $('[data-precio-consola]');
        const raw = input.value.trim();
        const v = raw === '' ? NaN : Number(raw);
        const linea = document.createElement('div');
        if (!Number.isFinite(v)) {
            linea.innerHTML = `&gt; actualizarPrecio(${raw || '…'})\n  <span class="cm">-- escribe un número para probar</span>`;
        } else if (v <= 0) {
            linea.innerHTML = `&gt; actualizarPrecio(${v})\n  ✘ IllegalArgumentException: <b>el precio debe ser &gt; 0</b>`;
        } else {
            linea.innerHTML = `&gt; actualizarPrecio(${v})\n  ✔ precio = <b>${v}</b> · regla cumplida`;
            if (!guardianOk) { guardianOk = true; descubrir('guardian', input); }
        }
        consola.appendChild(linea);
        consola.scrollTop = consola.scrollHeight;
        if (MOVIMIENTO) gsap.fromTo(linea, { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: .3 });
    }

    /* ---------- Invariante: el caso de la venta ---------- */
    const INVARIANTE = {
        a: 'Un stock de -3 no puede existir: el objeto quedó en un estado inválido. Busca otra opción.',
        b: '¡Correcto! Se valida antes de restar: si la venta no cumple, se rechaza y el stock sigue en 5.',
        c: 'Con el stock público, cualquiera podría dejarlo mal. La regla debe vivir dentro de Producto.'
    };
    function casoInvariante(b) {
        const caso = b.closest('.m3-caso');
        if (caso.classList.contains('resuelto')) return;
        const ok = b.dataset.opcion === caso.dataset.correcta;
        $$('button', caso).forEach(x => x.classList.remove('mal'));
        b.classList.add(ok ? 'ok' : 'mal');
        caso.classList.toggle('resuelto', ok);
        retro('inv', ok, INVARIANTE[b.dataset.opcion]);
        if (ok) descubrir('invariante', b);
    }

    /* =====================================================
       MISIÓN 2 · Explícalo con tu mundo
       ===================================================== */
    const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
    function medirM2() {
        const t = $('[data-ejemplo]').value, n = norm(t), largo = t.trim().length;
        const abstraccion = /abstracc/.test(n) || /relevante|esencial|importante/.test(n);
        const encapsul = /encapsul/.test(n) || /proteg|ocult|privad/.test(n);
        const ejemplo = largo >= 60 && /ejemplo|situaci|caso|como cuando|como un|como una|cajero|biciclet|telefon|celular|videojuego|puerta|carro|moto|nevera|televisor|control remoto|tienda|producto|cuenta|mundo|diari|vida|cotidian/.test(n);
        const diferencia = abstraccion && encapsul && largo >= 80;
        return [
            { req: 'ejemplo', ok: ejemplo, em: ejemplo ? 'sí' : '—', falta: 'un ejemplo de la vida diaria (puedes empezar con «Por ejemplo, …»)' },
            { req: 'relevante', ok: abstraccion, em: abstraccion ? 'sí' : '—', falta: 'qué es relevante (abstracción)' },
            { req: 'protegido', ok: encapsul, em: encapsul ? 'sí' : '—', falta: 'qué queda protegido (encapsulamiento)' },
            { req: 'diferencia', ok: diferencia, em: diferencia ? 'sí' : '—', falta: 'la diferencia explícita entre ambos' }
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
            const nueva = completarMision('m2', 'narrador', 30, boton);
            retro('m2', true, nueva ? '¡Misión completada! Explicaste la diferencia con un ejemplo cotidiano.' : '¡Muy bien explicado! Ya habías completado esta misión.');
        } else {
            retro('m2', false, 'Te falta: ' + faltan.map(c => c.falta).join(' · ') + '.');
        }
    }
    document.addEventListener('input', e => { if (e.target.hasAttribute('data-ejemplo')) pintarControl(); });

    /* =====================================================
       EVALUACIÓN: las 10 preguntas del original contrarreloj
       ===================================================== */
    const QUIZ = [
        { pregunta: '¿Qué busca la abstracción al modelar una clase?',
          opciones: ['Incluir cada detalle posible', 'Seleccionar las características relevantes', 'Convertir todos los datos en públicos', 'Eliminar los métodos'],
          correcta: 1, bien: 'Correcto. La abstracción conserva lo esencial para el problema.', mal: 'La abstracción conserva lo esencial para el problema.', objetivo: 'o1' },
        { pregunta: '¿Cuál es el principal objetivo del encapsulamiento?',
          opciones: ['Copiar toda la información', 'Proteger el estado interno de una clase', 'Eliminar los atributos', 'Crear más objetos'],
          correcta: 1, bien: 'Correcto. El estado se protege y se modifica mediante operaciones controladas.', mal: 'El estado se protege y se modifica mediante operaciones controladas.', objetivo: 'o2' },
        { pregunta: 'En una clase Producto, ¿cuál diseño expresa mejor encapsulamiento?',
          opciones: ['precio público sin reglas', 'precio privado y actualizarPrecio() público', 'todos los métodos privados', 'ningún atributo'],
          correcta: 1, bien: 'Correcto. El método público puede validar el cambio del campo privado.', mal: 'El método público puede validar el cambio del campo privado.', objetivo: 'o3' },
        { pregunta: '¿Qué representa la interfaz pública de un objeto?',
          opciones: ['Los detalles que nadie debe usar', 'Las operaciones disponibles para colaborar con él', 'Solo sus errores', 'La memoria física que ocupa'],
          correcta: 1, bien: 'Correcto. La interfaz pública es el contrato de uso del objeto.', mal: 'La interfaz pública es el contrato de uso del objeto.', objetivo: 'o2' },
        { pregunta: 'Si cambia la forma interna de guardar un precio, pero consultarPrecio() conserva su resultado, ¿qué beneficio se observa?',
          opciones: ['Acoplamiento fuerte', 'Ocultamiento de implementación', 'Duplicación', 'Herencia múltiple'],
          correcta: 1, bien: 'Correcto. Los consumidores dependen del contrato, no de la representación interna.', mal: 'Los consumidores dependen del contrato, no de la representación interna.', objetivo: 'o1' },
        { pregunta: 'En Java, ¿qué declaración define un campo de precio privado?',
          opciones: ['public double precio;', 'double private;', 'private double precio;', 'hidden double precio;'],
          correcta: 2, bien: 'Correcto. private controla el acceso y double declara el tipo del campo.', mal: 'private controla el acceso y double declara el tipo del campo.', objetivo: 'o3' },
        { pregunta: '¿Qué logra actualizarPrecio(double valor) al validar antes de asignar?',
          opciones: ['Convierte el campo en público', 'Mantiene la invariante del precio positivo', 'Elimina el constructor', 'Evita declarar el tipo del campo'],
          correcta: 1, bien: 'Correcto. La operación pública impide que una entrada inválida deje el objeto en un estado incorrecto.', mal: 'La operación pública impide que una entrada inválida deje el objeto en un estado incorrecto.', objetivo: 'o3' },
        { pregunta: 'En Java, ¿qué modificador limita un miembro a la propia clase?',
          opciones: ['public', 'protected', 'private', 'static'],
          correcta: 2, bien: 'Correcto. private es el nivel más restrictivo para un miembro de clase.', mal: 'private es el nivel más restrictivo para un miembro de clase.', objetivo: 'o3' },
        { pregunta: '¿Cuál es una invariante razonable para Producto?',
          opciones: ['El stock siempre es negativo', 'El precio debe mantenerse mayor que cero', 'Todo campo debe ser público', 'Vender nunca cambia el stock'],
          correcta: 1, bien: 'Correcto. Una invariante describe una condición que conserva válido al objeto.', mal: 'Una invariante describe una condición que conserva válido al objeto.', objetivo: 'o1' },
        { pregunta: 'Una API recibe {nombre, rol, promedio}. ¿Qué opción protege mejor el objeto?',
          opciones: ['Copiar los tres campos automáticamente', 'Aceptar solo una lista explícita de campos editables', 'Convertir todos los campos en texto', 'Ocultar el botón en la pantalla'],
          correcta: 1, bien: 'Correcto. Una lista permitida impide que el cliente modifique propiedades sensibles no autorizadas.', mal: 'Una lista permitida impide que el cliente modifique propiedades sensibles no autorizadas.', objetivo: 'o2' }
    ];

    function alClic(b) {
        if (b.dataset.comprobar !== undefined) return comprobar(b);
        if (b.dataset.opcion !== undefined && b.closest('[data-mision-casos="inv"]')) return casoInvariante(b);
        if (b.dataset.idea !== undefined) return verIdea(b);
        if (b.dataset.con !== undefined) return verCon(b);
        if (b.dataset.paso !== undefined) return verPaso(b);
        if (b.dataset.cuenta !== undefined) return verCuenta(b);
        if (b.dataset.acc !== undefined) return verAcc(b);
        if (b.dataset.api !== undefined) return verApi(b);
    }

    ova.arrancar({
        animaciones: {
            portada: slide => registrar(gsap.fromTo($$('.codigo', slide), { y: 30, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: 'back.out(1.6)', delay: .2, clearProps: 'transform' }))
        },
        acciones: {
            'precio-run': precioRun,
            'revisar-m2': revisarM2
        },
        alClic,
        quiz: {
            preguntas: QUIZ,
            mezclarOpciones: true,
            mensajes: { alto: '¡Excelente! Abstracción y encapsulamiento dominados.' }
        }
    });
})();
