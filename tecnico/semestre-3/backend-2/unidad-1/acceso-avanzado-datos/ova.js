(() => { 'use strict';
const ova = OVA.crear({clave:'ova-backend2-acceso-avanzado-datos-v2',xpMax:140,descubrimientos:['d1','d2','d3','d4','d5']});
const QUIZ = [
  {
    "pregunta": "¿Cuál es el propósito principal de la paginación en una API REST?",
    "opciones": [
      "Mejorar el diseño visual de la aplicación",
      "Reducir la carga de datos enviados en cada respuesta y mejorar el rendimiento",
      "Aumentar la seguridad de la API",
      "Eliminar la necesidad de filtros"
    ],
    "correcta": 1,
    "objetivo": "o1",
    "bien": "La paginación limita los datos enviados en cada respuesta.",
    "mal": "Repasa los filtros, las relaciones y las transacciones."
  },
  {
    "pregunta": "¿Qué tipo de relación existe entre un cliente y sus pedidos?",
    "opciones": [
      "Uno a Uno (1:1)",
      "Uno a Muchos (1:N)",
      "Muchos a Muchos (N:M)",
      "Sin relación"
    ],
    "correcta": 1,
    "objetivo": "o1",
    "bien": "Un cliente puede tener varios pedidos.",
    "mal": "Repasa los filtros, las relaciones y las transacciones."
  },
  {
    "pregunta": "¿Qué significa la 'A' en las propiedades ACID de las transacciones?",
    "opciones": [
      "Autenticación",
      "Atomicidad - todas las operaciones se completan o ninguna",
      "Autorización",
      "Algoritmo"
    ],
    "correcta": 1,
    "objetivo": "o1",
    "bien": "Atomicidad significa que la transacción se aplica completa o se revierte.",
    "mal": "Repasa los filtros, las relaciones y las transacciones."
  },
  {
    "pregunta": "¿Cuál es la fórmula correcta para calcular el offset en paginación?",
    "opciones": [
      "offset = page * limit",
      "offset = (page + 1) * limit",
      "offset = (page - 1) * limit",
      "offset = page / limit"
    ],
    "correcta": 2,
    "objetivo": "o1",
    "bien": "El desplazamiento es (página menos uno) por límite.",
    "mal": "Repasa los filtros, las relaciones y las transacciones."
  },
  {
    "pregunta": "¿Qué parámetro usarías para filtrar productos con precio mayor a 500?",
    "opciones": [
      "GET /productos?precio=500",
      "GET /productos?precioMax=500",
      "GET /productos?precioMin=500",
      "GET /productos?precio>500"
    ],
    "correcta": 2,
    "objetivo": "o1",
    "bien": "El precio mínimo filtra valores superiores al umbral.",
    "mal": "Repasa los filtros, las relaciones y las transacciones."
  },
  {
    "pregunta": "¿Cuál de las siguientes NO es una propiedad ACID?",
    "opciones": [
      "Atomicidad",
      "Consistencia",
      "Aislamiento",
      "Autenticación"
    ],
    "correcta": 3,
    "objetivo": "o1",
    "bien": "Las propiedades ACID son atomicidad, consistencia, aislamiento y durabilidad.",
    "mal": "Repasa los filtros, las relaciones y las transacciones."
  },
  {
    "pregunta": "¿Qué tipo de relación existe entre estudiantes y cursos (un estudiante toma muchos cursos, un curso tiene muchos estudiantes)?",
    "opciones": [
      "Uno a Uno (1:1)",
      "Uno a Muchos (1:N)",
      "Muchos a Muchos (N:M)",
      "Sin relación"
    ],
    "correcta": 2,
    "objetivo": "o1",
    "bien": "Los estudiantes y cursos se relacionan muchos a muchos.",
    "mal": "Repasa los filtros, las relaciones y las transacciones."
  },
  {
    "pregunta": "¿Qué capa concentra el acceso a la base de datos?",
    "opciones": [
      "Repositorio",
      "Ruta",
      "Interfaz"
    ],
    "correcta": 0,
    "objetivo": "o2",
    "bien": "El repositorio concentra el acceso a datos.",
    "mal": "Piensa en el componente que consulta y guarda entidades."
  }
];
document.addEventListener('click', event => { const b=event.target.closest('button[data-opcion]'); if (!b) return; const c=b.closest('.m3-caso'); if (!c || c.classList.contains('resuelto')) return; const p=c.dataset.pista; setTimeout(()=>{ const r=c.closest('section').querySelector('.retro'); if(r) r.textContent += ' ' + (b.dataset.opcion === c.dataset.correcta ? p : 'Pista: '+p); },0); }, true);

const secuencias = {"orden1": {"total": 4, "id": "d1", "tipo": "desc", "fin": "¡Correcto! El orden de los parámetros puede variar."}, "orden2": {"total": 4, "id": "m3", "tipo": "mision", "fin": "¡Correcto! Completaste el recorrido."}};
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
document.addEventListener('click',event=>{const b=event.target.closest('[data-verificar-filtros]');if(!b)return;const nombres=['categoria','min','max','disponible','calificacion'], valores=nombres.map(n=>document.getElementById('filtro-'+n).value), retro=document.getElementById('retro-filtros');if(valores.some(v=>!v)){retro.textContent='Selecciona una opción en cada filtro.';return;}if(valores.join('|')!=='laptops|500|3500|true|4'){retro.textContent='Revisa la categoría, ambos precios, la disponibilidad y la calificación solicitadas.';return;}retro.textContent='Correcto: GET /productos?categoria=laptops&precioMin=500&precioMax=3500&disponible=true&calificacionMin=4';ova.completarMision('m1','m1',30,b);});

ova.arrancar({alClic: b => { const id=b.dataset.descubrir; if (!id) return; document.getElementById('respuesta-'+id).hidden=false; ova.descubrir(id,b); },quiz:{preguntas:QUIZ,mezclarOpciones:true}});
})();
