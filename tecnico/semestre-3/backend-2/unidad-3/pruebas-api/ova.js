(() => { 'use strict';
const ova = OVA.crear({clave:'ova-backend2-pruebas-v1',xpMax:140,descubrimientos:['d1','d2','d3','d4','d5']});
const QUIZ = [
  {
    "pregunta": "Nivel 1. ¿Qué es un caso de prueba?",
    "opciones": [
      "Una situación específica con una entrada definida y un resultado esperado",
      "Un error que aparece en producción",
      "Una herramienta para escribir código más rápido",
      "La lista de endpoints que tiene una API"
    ],
    "correcta": 0,
    "objetivo": "o1",
    "bien": "Un caso de prueba combina una entrada, una acción y un resultado esperado.",
    "mal": "No es un error ni una lista. Recuerda qué se decide antes de ejecutar: qué envías y qué esperas."
  },
  {
    "pregunta": "Nivel 2. ¿Qué herramienta permite hacer pruebas manuales de una API sin crear una interfaz gráfica?",
    "opciones": [
      "Excel",
      "Postman",
      "Git",
      "npm"
    ],
    "correcta": 1,
    "objetivo": "o2",
    "bien": "Postman permite construir solicitudes y examinar respuestas manualmente.",
    "mal": "Git guarda versiones y npm instala paquetes. ¿Con cuál armas una solicitud HTTP y ves su respuesta?"
  },
  {
    "pregunta": "Nivel 3. Envías POST /productos con datos válidos y el producto se crea correctamente. ¿Qué código de estado es el más apropiado?",
    "opciones": [
      "200 OK",
      "400 Bad Request",
      "201 Created",
      "404 Not Found"
    ],
    "correcta": 2,
    "objetivo": "o3",
    "bien": "201 Created indica que el recurso se creó con éxito.",
    "mal": "200 dice que todo salió bien, pero hay un código propio para cuando se crea algo nuevo."
  },
  {
    "pregunta": "Nivel 4. Envías POST /productos sin el campo obligatorio \"nombre\". Una API bien diseñada debería responder…",
    "opciones": [
      "200 OK, porque la ruta existe",
      "404 Not Found, porque falta el nombre",
      "500 Internal Server Error, porque hubo un problema",
      "400 Bad Request, porque los datos enviados son incorrectos"
    ],
    "correcta": 3,
    "objetivo": "o3",
    "bien": "400 Bad Request comunica que la solicitud no cumple los requisitos.",
    "mal": "La ruta existe y el servidor no falló: el problema está en los datos que envió el cliente."
  },
  {
    "pregunta": "Nivel 5. Al escribir pruebas automatizadas, ¿por qué se separa la configuración de la app (app.js) del archivo que levanta el servidor (server.js)?",
    "opciones": [
      "Para que las pruebas usen la aplicación sin ejecutar app.listen() ni ocupar un puerto",
      "Porque Express no permite tener todo en un solo archivo",
      "Para que el código se vea más ordenado en el editor",
      "Porque Supertest solo funciona con dos archivos"
    ],
    "correcta": 0,
    "objetivo": "o4",
    "bien": "La aplicación puede importarse en las pruebas sin abrir un puerto con listen().",
    "mal": "No es cuestión de orden ni una exigencia de Express. ¿Qué hace listen() que la prueba no necesita?"
  },
  {
    "pregunta": "Nivel 6. Modificas el controlador de productos y al ejecutar npm test la prueba \"GET /productos devuelve 200\" falla. ¿Qué indica este resultado?",
    "opciones": [
      "Que la prueba está mal escrita y hay que borrarla",
      "Que el cambio alteró el comportamiento esperado: hay una diferencia entre el resultado esperado y el obtenido",
      "Que Node.js Test Runner dejó de funcionar",
      "Que el endpoint ya no existe en la API"
    ],
    "correcta": 1,
    "objetivo": "o4",
    "bien": "La prueba detecta que el resultado obtenido difiere del esperado.",
    "mal": "La prueba hizo su trabajo: comparó y encontró algo distinto. ¿Qué cambió justo antes?"
  }
];
document.addEventListener('click', event => { const b=event.target.closest('button[data-opcion]'); if (!b) return; const c=b.closest('.m3-caso'); if (!c || c.classList.contains('resuelto')) return; const p=c.dataset.pista; setTimeout(()=>{ const r=c.closest('section').querySelector('.retro'); if(r) r.textContent += ' ' + (b.dataset.opcion === c.dataset.correcta ? p : 'Pista: '+p); },0); }, true);
const casosProbados = new Set();
const respuestasPrueba = {consulta: 'HTTP 200 OK\n[{"nombre":"Teclado","precio":85000}]', crear: 'HTTP 201 Created\n{"id":2,"nombre":"Ratón"}', error: 'HTTP 400 Bad Request\n{"error":"El nombre es obligatorio"}'};
const ejecucionesRegresion = new Set();
document.addEventListener('click',event=>{const b=event.target.closest('[data-regresion]');if(!b)return;const tipo=b.dataset.regresion;ejecucionesRegresion.add(tipo);document.getElementById('resultado-regresion').textContent=tipo==='normal'?'$ npm test\n✓ GET /productos devuelve 200':'$ npm test\n✗ GET /productos: se esperaba 200 y se obtuvo 500';document.getElementById('cuenta-regresion').textContent=`Ejecuciones comparadas: ${ejecucionesRegresion.size}/2`;if(ejecucionesRegresion.size===2)ova.descubrir('d5',b);});

// Pregunta corta que aparece al explorar: el descubrimiento se gana al responderla bien.
const COMPRUEBA = {
 "d1": [
  {
   "p": "¿Cuál de estos es un caso de prueba completo?",
   "ops": [
    [
     "Enviar GET /productos y esperar 200 con la lista",
     true,
     "Tiene lo que se envía y el resultado que se espera."
    ],
    [
     "Enviar GET /productos y mirar qué sale",
     false,
     "Falta el resultado esperado: sin él no sabes si la prueba pasó."
    ]
   ]
  }
 ],
 "d3": [
  {
   "p": "Piden /productos/999 y ese producto no existe.",
   "ops": [
    [
     "404",
     true,
     "La solicitud está bien escrita, pero el recurso no existe."
    ],
    [
     "400",
     false,
     "400 es para datos inválidos. Aquí los datos están bien, pero no hay producto."
    ],
    [
     "200",
     false,
     "200 es para una consulta que sí encontró lo que buscaba."
    ]
   ]
  },
  {
   "p": "Envían POST /productos con un precio de texto.",
   "ops": [
    [
     "400",
     true,
     "Los datos no cumplen las reglas."
    ],
    [
     "201",
     false,
     "201 significa que el producto se creó, y con ese dato no debería crearse."
    ],
    [
     "404",
     false,
     "La ruta existe. El problema está en los datos."
    ]
   ]
  },
  {
   "p": "Envían POST /productos con datos correctos.",
   "ops": [
    [
     "201",
     true,
     "Se creó un producto nuevo."
    ],
    [
     "200",
     false,
     "Hay un código más preciso para cuando se crea algo."
    ],
    [
     "400",
     false,
     "400 es para datos inválidos, y estos son correctos."
    ]
   ]
  }
 ],
 "d4": [
  {
   "p": "La API responde 500 y la prueba tiene assert.equal(status, 200). ¿Qué pasa?",
   "ops": [
    [
     "La prueba falla",
     true,
     "500 no es igual a 200: la aserción avisa de la diferencia."
    ],
    [
     "La prueba pasa, porque hubo respuesta",
     false,
     "La aserción no mira si hubo respuesta, sino si el código es 200."
    ]
   ]
  }
 ]
};
function comprobar(id, boton) {
  const nota = document.getElementById('respuesta-' + id);
  nota.hidden = false;
  if (document.getElementById('comprueba-' + id)) return;
  const caja = document.createElement('div');
  caja.className = 'm3-caso comprueba'; caja.id = 'comprueba-' + id;
  caja.innerHTML = '<p></p><div></div><p class="retro" aria-live="polite"></p>';
  nota.after(caja);
  const [texto, opciones, retro] = caja.children, preguntas = COMPRUEBA[id];
  let n = 0;
  const pintar = () => {
    texto.textContent = (preguntas.length > 1 ? `${n + 1} de ${preguntas.length}: ` : '') + preguntas[n].p;
    opciones.replaceChildren(...ova.mezclar(preguntas[n].ops).map(([rotulo, ok, explica]) => {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = rotulo;
      b.addEventListener('click', () => {
        if (caja.classList.contains('resuelto')) return;
        opciones.querySelectorAll('.mal').forEach(x => x.classList.remove('mal'));
        b.classList.add(ok ? 'ok' : 'mal');
        retro.className = 'retro ' + (ok ? 'ok' : 'mal');
        retro.textContent = (ok ? 'Correcto. ' : 'Inténtalo de nuevo. ') + explica;
        if (!ok) return;
        if (++n < preguntas.length) { pintar(); texto.tabIndex = -1; texto.focus(); return; }
        caja.classList.add('resuelto'); ova.descubrir(id, b);
      });
      return b;
    }));
  };
  pintar();
}
ova.arrancar({alClic: b => { if (b.dataset.prueba) { const caso=b.dataset.prueba; casosProbados.add(caso); document.getElementById('respuesta-prueba').textContent=respuestasPrueba[caso]; document.getElementById('cuenta-pruebas').textContent=`Casos probados: ${casosProbados.size}/3`; if(casosProbados.size===3) ova.descubrir('d2',b); return; } const id=b.dataset.descubrir; if (!id) return; comprobar(id,b); },quiz:{preguntas:QUIZ,mezclarOpciones:true}});
})();
