(() => { 'use strict';
const ova = OVA.crear({clave:'ova-backend2-documentacion-v1',xpMax:140,descubrimientos:['d1','d2','d3','d4','d5']});
const QUIZ = [
  {
    "pregunta": "Nivel 1 — ¿Dónde suele ubicarse el archivo README en un proyecto?",
    "opciones": [
      "Dentro de la carpeta src",
      "En la raíz del repositorio",
      "En el archivo package.json",
      "En el servidor de producción"
    ],
    "correcta": 1,
    "objetivo": "o2",
    "bien": "El README suele estar en la raíz para que pueda encontrarse al abrir el repositorio.",
    "mal": "Repasa los ejemplos del contenido."
  },
  {
    "pregunta": "Nivel 2 — ¿Cuál es el propósito principal de la tabla de endpoints en la documentación de una API?",
    "opciones": [
      "Describir métodos, rutas, parámetros y respuestas para usar la API sin leer el código",
      "Guardar los datos de los usuarios de la aplicación",
      "Acelerar la ejecución de las rutas del servidor",
      "Reemplazar las pruebas de los endpoints"
    ],
    "correcta": 0,
    "objetivo": "o3",
    "bien": "La tabla explica cómo invocar cada operación y qué respuestas esperar.",
    "mal": "Repasa los ejemplos del contenido."
  },
  {
    "pregunta": "Nivel 3 — ¿Qué información NO debería publicarse en el README de un repositorio?",
    "opciones": [
      "El comando para instalar las dependencias",
      "La descripción del proyecto",
      "Las contraseñas y credenciales reales de la base de datos",
      "La lista de tecnologías utilizadas"
    ],
    "correcta": 2,
    "objetivo": "o2",
    "bien": "Las credenciales reales deben mantenerse fuera de la documentación pública.",
    "mal": "Repasa los ejemplos del contenido."
  },
  {
    "pregunta": "Nivel 4 — Un desarrollador cambia la ruta /productos por /items, pero no actualiza la tabla de endpoints. ¿Qué riesgo genera?",
    "opciones": [
      "Ninguno: el código es lo único que importa",
      "La API deja de funcionar automáticamente",
      "Los consumidores de la API tendrán errores porque la documentación quedó desactualizada",
      "El repositorio se vuelve privado"
    ],
    "correcta": 2,
    "objetivo": "o1",
    "bien": "Una ruta desactualizada puede llevar a los consumidores a usar una dirección incorrecta.",
    "mal": "Repasa los ejemplos del contenido."
  },
  {
    "pregunta": "Nivel 5 — ¿Por qué se escribe `const PORT = process.env.PORT || 3000;` en lugar de `const PORT = 3000;` antes de desplegar?",
    "opciones": [
      "Porque process.env hace que el servidor inicie más rápido",
      "Para que el entorno de despliegue pueda asignar el puerto y exista un valor predeterminado en local",
      "Porque Express no permite puertos fijos",
      "Para que el README se vea más profesional"
    ],
    "correcta": 1,
    "objetivo": "o4",
    "bien": "El entorno puede asignar el puerto y la aplicación conserva un valor de respaldo.",
    "mal": "Repasa los ejemplos del contenido."
  },
  {
    "pregunta": "Nivel 6 — Al preparar el despliegue, un backend solo funciona en el computador de su autor porque las credenciales y rutas están escritas a mano en el código. ¿Cuál es el problema de fondo?",
    "opciones": [
      "El servidor de producción es incompatible con Node.js",
      "Faltan imágenes en el README",
      "El package.json tiene demasiadas dependencias",
      "La aplicación depende del entorno local del desarrollador en lugar de usar configuración por entorno"
    ],
    "correcta": 3,
    "objetivo": "o4",
    "bien": "Los valores que cambian entre entornos deben configurarse fuera del código fijo.",
    "mal": "Repasa los ejemplos del contenido."
  }
];
document.addEventListener('click', event => { const b=event.target.closest('button[data-opcion]'); if (!b) return; const c=b.closest('.m3-caso'); if (!c || c.classList.contains('resuelto')) return; const p=c.dataset.pista; setTimeout(()=>{ const r=c.closest('section').querySelector('.retro'); if(r) r.textContent += ' ' + (b.dataset.opcion === c.dataset.correcta ? p : 'Pista: '+p); },0); }, true);

const secuencias = {"orden1": {"total": 4, "id": "d2", "tipo": "desc", "fin": "¡Correcto! Completaste el recorrido."}};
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
