/**
 * Nombre visible de cada carpeta de materia, por programa y semestre.
 *
 * Lo comparten los listados que se generan solos (ENLACES-OVAS.md y
 * ESTADO-MIGRACION.md). Si una materia no está aquí, se muestra su carpeta con
 * los guiones cambiados por espacios: agrega las materias nuevas para que
 * salgan con su nombre real.
 */

export const NOMBRES = {
  'tecnico/semestre-1': {
    'ingles-i': 'Inglés Técnico I',
    'aprendizaje-autonomo': 'Aprendizaje autónomo',
    'fundamentos-de-programacion': 'Fundamentos de programación',
    'habilidades-comunicativas-1': 'Habilidades comunicativas I',
    'matematica-basica': 'Matemática Básica',
    'introduccion-programacion-web': 'Introducción a la programación web',
  },
  'tecnico/semestre-2': {
    'ingles-ii': 'Inglés Técnico II',
    'estadistica-y-probabilidad': 'Estadística y probabilidad',
    'habilidades-comunicativas-2': 'Habilidades comunicativas II',
    'backend': 'Programación Web I – Backend',
    'base-de-datos': 'Base de datos',
    'diseno-interfaces-usuario-frontend': 'Diseño de interfaces de usuario – Frontend',
  },
  'tecnico/semestre-3': {
    'servicios-computacion-nube': 'Servicios de computación en la nube',
    'proyecto-web': 'Proyecto Web',
    'innovacion-emprendimiento-digital': 'Innovación y emprendimiento digital',
    'seguridad-aplicaciones-web': 'Seguridad en Aplicaciones Web',
    'backend-2': 'Programación Web II – Backend',
  },
  'tecnologo/semestre-1': {
    'algebra-lineal': 'Álgebra Lineal',
    'aprendizaje-autonomo': 'Aprendizaje autónomo',
    'arquitectura-sistemas': 'Arquitectura de sistemas de información',
    'competencias-comunicativas': 'Competencias comunicativas',
    'fundamentos-matematicos': 'Fundamentos matemáticos',
    'introduccion-logica-programacion': 'Introducción a la lógica de programación',
  },
  'tecnologo/semestre-2': {
    'base-de-datos-1': 'Base de datos 1',
    'electiva-libre-1-shell': 'Electiva libre 1',
    'estadistica': 'Estadística',
    'ingles-i': 'Inglés 1',
    'programacion-orientada-a-objetos': 'Programación orientada a objetos',
    'requerimientos-sistemas-informacion': 'Requerimientos de sistemas de información',
  },
  'tecnologo/semestre-3': {
    'base-de-datos-2': 'Bases de Datos II',
    'electiva-libre-ii': 'Electiva Libre II',
    'ingles-ii': 'Inglés 2',
  },
};

/** Nombre visible de una materia ('tecnico', 'semestre-2', 'base-de-datos'). */
export function nombreMateria(programa, semestre, slug) {
  return (NOMBRES[`${programa}/${semestre}`] || {})[slug] || slug.replace(/-/g, ' ');
}
