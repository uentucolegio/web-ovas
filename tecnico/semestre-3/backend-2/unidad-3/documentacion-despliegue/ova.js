(() => { 'use strict';
const ova = OVA.crear({clave:'ova-backend2-documentacion-v1',xpMax:140,descubrimientos:['d1','d2','d3','d4','d5']});
const QUIZ = [
  {
    "pregunta": "Nivel 1. ¿Dónde suele ubicarse el archivo README en un proyecto?",
    "opciones": [
      "Dentro de la carpeta src",
      "En la raíz del repositorio",
      "En el archivo package.json",
      "En el servidor de producción"
    ],
    "correcta": 1,
    "objetivo": "o2",
    "bien": "El README suele estar en la raíz para que pueda encontrarse al abrir el repositorio.",
    "mal": "Debe verse apenas se abre el repositorio, sin entrar a ninguna carpeta."
  },
  {
    "pregunta": "Nivel 2. ¿Cuál es el propósito principal de la tabla de endpoints en la documentación de una API?",
    "opciones": [
      "Describir métodos, rutas, parámetros y respuestas para usar la API sin leer el código",
      "Guardar los datos de los usuarios de la aplicación",
      "Acelerar la ejecución de las rutas del servidor",
      "Reemplazar las pruebas de los endpoints"
    ],
    "correcta": 0,
    "objetivo": "o3",
    "bien": "La tabla explica cómo invocar cada operación y qué respuestas esperar.",
    "mal": "La tabla no guarda datos ni reemplaza las pruebas. Piensa en quien va a usar la API sin conocer el código."
  },
  {
    "pregunta": "Nivel 3. ¿Qué información NO debería publicarse en el README de un repositorio?",
    "opciones": [
      "El comando para instalar las dependencias",
      "La descripción del proyecto",
      "Las contraseñas y credenciales reales de la base de datos",
      "La lista de tecnologías utilizadas"
    ],
    "correcta": 2,
    "objetivo": "o2",
    "bien": "Las credenciales reales deben mantenerse fuera de la documentación pública.",
    "mal": "El README es público. ¿Qué dato permitiría que un extraño entrara a tu base de datos?"
  },
  {
    "pregunta": "Nivel 4. Un desarrollador cambia la ruta /productos por /items, pero no actualiza la tabla de endpoints. ¿Qué riesgo genera?",
    "opciones": [
      "Ninguno: el código es lo único que importa",
      "La API deja de funcionar automáticamente",
      "Los consumidores de la API tendrán errores porque la documentación quedó desactualizada",
      "El repositorio se vuelve privado"
    ],
    "correcta": 2,
    "objetivo": "o1",
    "bien": "Una ruta desactualizada puede llevar a los consumidores a usar una dirección incorrecta.",
    "mal": "La API sigue funcionando, pero alguien todavía sigue la tabla vieja. ¿A quién afecta?"
  },
  {
    "pregunta": "Nivel 5. ¿Por qué se escribe `const PORT = process.env.PORT || 3000;` en lugar de `const PORT = 3000;` antes de desplegar?",
    "opciones": [
      "Porque process.env hace que el servidor inicie más rápido",
      "Para que el entorno de despliegue pueda asignar el puerto y exista un valor predeterminado en local",
      "Porque Express no permite puertos fijos",
      "Para que el README se vea más profesional"
    ],
    "correcta": 1,
    "objetivo": "o4",
    "bien": "El entorno puede asignar el puerto y la aplicación conserva un valor de respaldo.",
    "mal": "No es por velocidad ni por Express. ¿Quién decide el puerto en un servidor que no es tuyo?"
  },
  {
    "pregunta": "Nivel 6. Al preparar el despliegue, un backend solo funciona en el computador de su autor porque las credenciales y rutas están escritas a mano en el código. ¿Cuál es el problema de fondo?",
    "opciones": [
      "El servidor de producción es incompatible con Node.js",
      "Faltan imágenes en el README",
      "El package.json tiene demasiadas dependencias",
      "La aplicación depende del entorno local del desarrollador en lugar de usar configuración por entorno"
    ],
    "correcta": 3,
    "objetivo": "o4",
    "bien": "Los valores que cambian entre entornos deben configurarse fuera del código fijo.",
    "mal": "El código es el mismo en los dos equipos. ¿Qué cambia de un equipo a otro?"
  }
];
document.addEventListener('click', event => { const b=event.target.closest('button[data-opcion]'); if (!b) return; const c=b.closest('.m3-caso'); if (!c || c.classList.contains('resuelto')) return; const p=c.dataset.pista; setTimeout(()=>{ const r=c.closest('section').querySelector('.retro'); if(r) r.textContent += ' ' + (b.dataset.opcion === c.dataset.correcta ? p : 'Pista: '+p); },0); }, true);

const secuencias = {"orden1": {"total": 4, "id": "d2", "tipo": "desc", "fin": "¡Correcto! Completaste el recorrido."}, "orden2": {"total": 4, "id": "d5", "tipo": "desc", "fin": "¡Correcto! La API arranca con su configuración y luego compruebas que responde como dice la documentación."}};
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
   "p": "Cambiaste el comando de inicio del proyecto. ¿Qué haces con el README?",
   "ops": [
    [
     "Lo actualizo en el mismo cambio",
     true,
     "Así las instrucciones siempre coinciden con el código."
    ],
    [
     "Lo dejo igual, el código es lo importante",
     false,
     "Quien siga el README usará un comando que ya no existe."
    ]
   ]
  }
 ],
 "d3": [
  {
   "p": "Según el mapa, ¿qué envías para crear un producto?",
   "ops": [
    [
     "POST /productos con nombre y precio",
     true,
     "El mapa indica el método, la ruta y los datos necesarios."
    ],
    [
     "GET /productos con nombre y precio",
     false,
     "GET consulta la lista. Busca la fila que responde 201."
    ],
    [
     "POST /productos sin datos",
     false,
     "Sin nombre ni precio, la API responde 400."
    ]
   ]
  }
 ],
 "d4": [
  {
   "p": "¿Dónde escribes la contraseña real de la base de datos?",
   "ops": [
    [
     "En una variable de entorno del servidor",
     true,
     "El código la lee con process.env y nunca queda en el repositorio."
    ],
    [
     "En el README",
     false,
     "El README lo puede leer cualquiera que vea el repositorio."
    ],
    [
     "En una constante del código",
     false,
     "El código se sube al repositorio y la contraseña quedaría a la vista."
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
