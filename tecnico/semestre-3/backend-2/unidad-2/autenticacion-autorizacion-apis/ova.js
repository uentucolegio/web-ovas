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
    "mal": "Repasa la diferencia entre identidad, sesión y permisos."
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
    "mal": "Repasa la diferencia entre identidad, sesión y permisos."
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
    "bien": "El payload contiene los claims.",
    "mal": "Repasa la diferencia entre identidad, sesión y permisos."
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
    "mal": "Repasa la diferencia entre identidad, sesión y permisos."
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
    "mal": "Repasa la diferencia entre identidad, sesión y permisos."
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
    "mal": "Piensa en la decisión posterior a identificar al usuario."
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
ova.arrancar({alClic: b => { const id=b.dataset.descubrir; if (!id) return; document.getElementById('respuesta-'+id).hidden=false; ova.descubrir(id,b); },quiz:{preguntas:QUIZ,mezclarOpciones:true}});
})();
