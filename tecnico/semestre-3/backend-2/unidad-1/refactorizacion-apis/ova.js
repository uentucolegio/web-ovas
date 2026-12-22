(() => { 'use strict';
const ova = OVA.crear({clave:'ova-backend2-refactorizacion-apis-v1',xpMax:140,descubrimientos:['d1','d2','d3','d4','d5']});
const QUIZ = [
  {
    "pregunta": "¿Qué significa refactorizar?",
    "opciones": [
      "Mejorar la estructura sin cambiar el comportamiento esperado",
      "Añadir funciones sin revisar el código",
      "Eliminar todas las consultas"
    ],
    "correcta": 0,
    "objetivo": "o1",
    "bien": "El código queda mejor organizado y la API sigue respondiendo lo mismo.",
    "mal": "Refactorizar no agrega funciones ni quita consultas: piensa en qué cambia por dentro y qué debe seguir igual por fuera."
  },
  {
    "pregunta": "¿Qué hace principalmente un controlador?",
    "opciones": [
      "Coordina la solicitud y utiliza servicios",
      "Guarda directamente todos los datos",
      "Define las tablas de la base de datos"
    ],
    "correcta": 0,
    "objetivo": "o2",
    "bien": "El controlador recibe la petición, le pide el trabajo al servicio y arma la respuesta.",
    "mal": "El controlador no guarda datos ni define tablas: recibe la petición, llama al servicio y responde."
  },
  {
    "pregunta": "¿Qué capa se comunica con la base de datos?",
    "opciones": [
      "Repositorio",
      "Ruta",
      "Interfaz"
    ],
    "correcta": 0,
    "objetivo": "o2",
    "bien": "El repositorio concentra las consultas, así un cambio en los datos se hace en un solo lugar.",
    "mal": "La ruta solo indica la dirección que se atiende y la interfaz está en el cliente. Busca la capa dedicada a los datos."
  },
  {
    "pregunta": "¿Para qué puede utilizarse un middleware?",
    "opciones": [
      "Validar la solicitud antes del controlador",
      "Sustituir toda base de datos",
      "Dibujar una interfaz"
    ],
    "correcta": 0,
    "objetivo": "o2",
    "bien": "Se ejecuta antes del controlador y puede detener la solicitud o dejarla seguir con next().",
    "mal": "Un middleware actúa en el camino entre la ruta y el controlador; no reemplaza la base de datos ni dibuja pantallas."
  },
  {
    "pregunta": "¿Qué ventaja aporta separar responsabilidades?",
    "opciones": [
      "Facilita el mantenimiento y la reutilización",
      "Elimina la necesidad de pruebas",
      "Garantiza que la API no tenga errores"
    ],
    "correcta": 0,
    "objetivo": "o1",
    "bien": "Cada cambio se hace en una sola capa y esa capa se puede usar desde otros lugares.",
    "mal": "Ninguna organización elimina las pruebas ni garantiza cero errores. Piensa en qué se vuelve más fácil al cambiar el código."
  },
  {
    "pregunta": "¿Dónde debe estar la regla de descuentos?",
    "opciones": [
      "En el servicio",
      "En la ruta",
      "En la respuesta HTTP"
    ],
    "correcta": 0,
    "objetivo": "o3",
    "bien": "El descuento es una regla del negocio y las reglas del negocio viven en el servicio.",
    "mal": "La ruta atiende la dirección y la respuesta solo muestra el resultado. El descuento es una regla del negocio."
  }
];
document.addEventListener('click', event => { const b=event.target.closest('button[data-opcion]'); if (!b) return; const c=b.closest('.m3-caso'); if (!c || c.classList.contains('resuelto')) return; const p=c.dataset.pista; setTimeout(()=>{ const r=c.closest('section').querySelector('.retro'); if(r) r.textContent += ' ' + (b.dataset.opcion === c.dataset.correcta ? p : 'Pista: '+p); },0); }, true);
// Pregunta corta que aparece al explorar: el descubrimiento se gana al responderla bien.
const COMPRUEBA = {
 "d1": [
  {
   "p": "Cambia el nombre de la tabla de productos. ¿Qué parte de este código tienes que tocar?",
   "ops": [
    [
     "La ruta",
     true,
     "La consulta está escrita dentro de la ruta: por eso un cambio en los datos obliga a tocarla."
    ],
    [
     "Solo el repositorio",
     false,
     "Este código todavía no tiene repositorio. Mira dónde está escrita la consulta."
    ]
   ]
  }
 ],
 "d2": [
  {
   "p": "La regla “una tarea vencida no se puede completar” va en…",
   "ops": [
    [
     "el servicio",
     true,
     "Es una regla del negocio, y esas las aplica el servicio."
    ],
    [
     "el controlador",
     false,
     "El controlador coordina la petición y la respuesta. Busca la capa que aplica reglas."
    ],
    [
     "el repositorio",
     false,
     "El repositorio solo lee y guarda datos. Busca la capa que aplica reglas."
    ]
   ]
  }
 ],
 "d3": [
  {
   "p": "El repositorio ya tiene los productos. ¿A quién se los entrega primero?",
   "ops": [
    [
     "Al servicio",
     true,
     "La respuesta vuelve en orden contrario: repositorio, servicio, controlador y cliente."
    ],
    [
     "Al cliente",
     false,
     "El repositorio no habla con el cliente. Recorre el camino al revés, capa por capa."
    ],
    [
     "A la ruta",
     false,
     "Recorre el camino al revés: ¿qué capa llamó al repositorio?"
    ]
   ]
  }
 ],
 "d4": [
  {
   "p": "Llega POST /users sin correo y validar lo detecta. ¿Se ejecuta crearUsuario?",
   "ops": [
    [
     "No, validar responde con un error",
     true,
     "Como validar no llama a next(), la solicitud se detiene antes del controlador."
    ],
    [
     "Sí, siempre se ejecuta",
     false,
     "El controlador solo se ejecuta si validar llama a next()."
    ]
   ]
  }
 ],
 "d5": [
  {
   "p": "Después de refactorizar, ¿qué debe recibir quien llama a GET /products?",
   "ops": [
    [
     "La misma respuesta de antes",
     true,
     "Cambia la organización por dentro, no lo que la API devuelve."
    ],
    [
     "Una respuesta con otra forma",
     false,
     "Eso cambiaría el comportamiento, y refactorizar lo conserva."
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
ova.arrancar({alClic: b => { const id=b.dataset.descubrir; if (!id) return; comprobar(id,b); },quiz:{preguntas:QUIZ,mezclarOpciones:true}});
})();
