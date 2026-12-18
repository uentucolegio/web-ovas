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
    "bien": "Correcto. Mejorar la estructura sin cambiar el comportamiento esperado.",
    "mal": "Repasa la responsabilidad de cada parte."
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
    "bien": "Correcto. Coordina la solicitud y utiliza servicios.",
    "mal": "Repasa la responsabilidad de cada parte."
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
    "bien": "Correcto. Repositorio.",
    "mal": "Repasa la responsabilidad de cada parte."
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
    "bien": "Correcto. Validar la solicitud antes del controlador.",
    "mal": "Repasa la responsabilidad de cada parte."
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
    "bien": "Correcto. Facilita el mantenimiento y la reutilización.",
    "mal": "Repasa la responsabilidad de cada parte."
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
    "bien": "Correcto. En el servicio.",
    "mal": "Repasa la responsabilidad de cada parte."
  }
];
ova.arrancar({alClic: b => { const id=b.dataset.descubrir; if (!id) return; document.getElementById('respuesta-'+id).hidden=false; ova.descubrir(id,b); },quiz:{preguntas:QUIZ,mezclarOpciones:true}});
})();
