(() => { 'use strict';
const ova = OVA.crear({clave:'ova-backend2-autenticacion-autorizacion-v2',xpMax:140,descubrimientos:['d1','d2','d3','d4','d5']});
const QUIZ = [
  {
    "pregunta": "¿Qué proceso verifica la identidad de un usuario?",
    "opciones": [
      "Autenticación",
      "Autorización",
      "Encriptación",
      "Hashing"
    ],
    "correcta": 0,
    "objetivo": "o1",
    "bien": "La autenticación comprueba la identidad.",
    "mal": "Una decide qué puedes hacer y la otra comprueba quién eres. El hash y el cifrado son técnicas, no procesos de acceso."
  },
  {
    "pregunta": "¿Cuál es la principal diferencia entre sesiones y tokens JWT?",
    "opciones": [
      "Las sesiones son más rápidas",
      "En sesiones el servidor conserva estado; con JWT el cliente presenta un token firmado",
      "Los tokens no expiran",
      "Las sesiones no usan cookies"
    ],
    "correcta": 1,
    "objetivo": "o2",
    "bien": "La sesión mantiene estado en el servidor; el cliente presenta el token.",
    "mal": "Los tokens sí expiran y las sesiones suelen usar cookies. Fíjate en dónde queda guardado el estado."
  },
  {
    "pregunta": "En un JWT, ¿qué parte contiene claims como el usuario y la fecha de expiración?",
    "opciones": [
      "Header",
      "Firma",
      "Payload",
      "Cookie"
    ],
    "correcta": 2,
    "objetivo": "o2",
    "bien": "El payload lleva los claims, como sub y exp.",
    "mal": "El header describe el algoritmo y la firma protege el token. ¿Qué parte lleva los datos?"
  },
  {
    "pregunta": "¿Qué principio recomienda dar a cada usuario solo los permisos necesarios?",
    "opciones": [
      "Máximo privilegio",
      "Mínimo privilegio",
      "Permiso total",
      "Privacidad cero"
    ],
    "correcta": 1,
    "objetivo": "o3",
    "bien": "El mínimo privilegio limita permisos a lo necesario.",
    "mal": "Dar más permisos de los que se usan aumenta el daño si roban la cuenta."
  },
  {
    "pregunta": "Un usuario con rol 'cliente' intenta eliminar a otro usuario. ¿Qué debería ocurrir?",
    "opciones": [
      "Autenticación exitosa, autorización exitosa",
      "Autenticación exitosa, autorización denegada",
      "Autenticación denegada",
      "El token se genera automáticamente"
    ],
    "correcta": 1,
    "objetivo": "o3",
    "bien": "Estar autenticado no autoriza a eliminar usuarios.",
    "mal": "El sistema sí sabe quién es el usuario. Ahora pregúntate si su rol le permite eliminar cuentas."
  },
  {
    "pregunta": "¿Qué proceso decide qué acciones puede realizar una identidad?",
    "opciones": [
      "Autorización",
      "Autenticación",
      "Paginación"
    ],
    "correcta": 0,
    "objetivo": "o1",
    "bien": "La autorización decide los permisos.",
    "mal": "Es la decisión posterior a identificar al usuario."
  }
];
document.addEventListener('click', event => { const b=event.target.closest('button[data-opcion]'); if (!b) return; const c=b.closest('.m3-caso'); if (!c || c.classList.contains('resuelto')) return; const p=c.dataset.pista; setTimeout(()=>{ const r=c.closest('section').querySelector('.retro'); if(r) r.textContent += ' ' + (b.dataset.opcion === c.dataset.correcta ? p : 'Pista: '+p); },0); }, true);

const secuencias = {"orden1": {"total": 3, "id": "d4", "tipo": "desc", "fin": "¡Correcto! Completaste el recorrido."}, "orden2": {"total": 4, "id": "m1", "tipo": "mision", "fin": "¡Correcto! Completaste el recorrido."}};
const avanceSecuencia = {};
document.addEventListener('click', event => {
  const boton = event.target.closest('button[data-secuencia]');
  if (!boton) return;
  const id = boton.dataset.secuencia, cfg = secuencias[id], panel = boton.closest('[data-panel-secuencia]');
  if (!cfg || !panel) return;
  const estado = avanceSecuencia[id] || 0, salida = panel.querySelector('[data-estado-secuencia]');
  if (boton.dataset.paso !== String(estado)) {
    salida.textContent = 'Ese paso todavía no corresponde. Revisa el paso anterior e inténtalo de nuevo.';
    return;
  }
  boton.disabled = true; avanceSecuencia[id] = estado + 1;
  const elegidos = panel.querySelector('[data-orden-elegido]');
  const elemento = document.createElement('li'); elemento.textContent = boton.textContent; elegidos.appendChild(elemento);
  if (avanceSecuencia[id] === cfg.total) {
    salida.textContent = cfg.fin;
    if (cfg.tipo === 'desc') ova.descubrir(cfg.id, boton);
    else ova.completarMision(cfg.id, cfg.id, 30, boton);
  } else salida.textContent = `Paso ${avanceSecuencia[id]} de ${cfg.total} correcto. Elige el siguiente.`;
});
// Pregunta corta que aparece al explorar: el descubrimiento se gana al responderla bien.
const COMPRUEBA = {
 "d1": [
  {
   "p": "Escribes tu correo y tu contraseña y el sistema confirma que eres tú. ¿Qué proceso ocurrió?",
   "ops": [
    [
     "Autenticación",
     true,
     "Se comprobó tu identidad. Todavía no se decide qué puedes hacer."
    ],
    [
     "Autorización",
     false,
     "Aún no se decide ningún permiso: solo se comprueba quién eres."
    ]
   ]
  }
 ],
 "d2": [
  {
   "p": "¿Qué guarda la base de datos para comprobar la contraseña al entrar?",
   "ops": [
    [
     "El hash de la contraseña",
     true,
     "Al entrar se compara lo que escribes con ese hash, sin guardar la contraseña."
    ],
    [
     "La contraseña tal como se escribió",
     false,
     "Si roban la base de datos, todas las contraseñas quedarían a la vista."
    ]
   ]
  }
 ],
 "d3": [
  {
   "p": "El servidor no guarda el estado y en cada petición solo verifica una firma. ¿Qué mecanismo usa?",
   "ops": [
    [
     "Token firmado",
     true,
     "El cliente presenta el token y el servidor comprueba su firma."
    ],
    [
     "Sesión",
     false,
     "Con sesiones, el servidor sí guarda el estado de cada usuario."
    ]
   ]
  }
 ],
 "d5": [
  {
   "p": "Un cliente que ya inició sesión intenta borrar un producto. ¿Qué responde la API?",
   "ops": [
    [
     "403",
     true,
     "La API sabe quién es, pero su rol no tiene ese permiso."
    ],
    [
     "401",
     false,
     "401 es para quien no se ha autenticado, y este cliente ya inició sesión."
    ],
    [
     "200",
     false,
     "Eso permitiría que cualquier cliente administrara productos."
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
