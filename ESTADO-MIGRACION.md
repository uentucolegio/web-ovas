# Estado de la migración de los OVAs

Avance de la migración de los OVAs al formato nuevo (diapositivas por familias).
Un OVA cuenta como hecho cuando está en el formato nuevo y su ficha `ova.json` dice `"estado": "listo"`.

> ⚙️ **Este archivo se genera solo.** Lo genera `scripts/generar-estado-migracion.mjs` en
> cada push a `main` y se publica en la rama `listados`. No lo edites a mano: los
> cambios se perderían en la siguiente actualización.

| Estado | Qué significa |
|---|---|
| Migrado | Pasó del formato anterior al nuevo y está listo |
| Nuevo | Se creó directamente en el formato nuevo y está listo |
| En borrador | Ya está en el formato nuevo, pero su ficha todavía dice `borrador` |
| Pendiente | Sigue en el formato anterior |

## Resumen

| Programa | OVAs | Migrados | Nuevos | En borrador | Pendientes | Avance |
|---|---:|---:|---:|---:|---:|---|
| Técnico | 158 | 92 | 0 | 0 | 66 | ▰▰▰▰▰▰▱▱▱▱ 58 % |
| Tecnólogo | 181 | 115 | 57 | 0 | 9 | ▰▰▰▰▰▰▰▰▰▰ 95 % |
| **Total** | 339 | 207 | 57 | 0 | 75 | ▰▰▰▰▰▰▰▰▱▱ 78 % |

## Avance por materia

### Técnico

| Semestre | Materia | Familia | OVAs | Hechos | En borrador | Pendientes | Avance |
|---:|---|---|---:|---:|---:|---:|---|
| 1 | Aprendizaje autónomo | taller | 12 | 0 | 0 | 12 | ▱▱▱▱▱▱▱▱▱▱ 0 % |
| 1 | Fundamentos de programación | laboratorio | 9 | 0 | 0 | 9 | ▱▱▱▱▱▱▱▱▱▱ 0 % |
| 1 | Habilidades comunicativas I | taller | 9 | 0 | 0 | 9 | ▱▱▱▱▱▱▱▱▱▱ 0 % |
| 1 | Inglés Técnico I | idiomas | 9 | 9 | 0 | 0 | ▰▰▰▰▰▰▰▰▰▰ 100 % |
| 1 | Introducción a la programación web | laboratorio | 9 | 0 | 0 | 9 | ▱▱▱▱▱▱▱▱▱▱ 0 % |
| 1 | Matemática Básica | pizarra | 10 | 10 | 0 | 0 | ▰▰▰▰▰▰▰▰▰▰ 100 % |
| 2 | Base de datos | laboratorio | 8 | 8 | 0 | 0 | ▰▰▰▰▰▰▰▰▰▰ 100 % |
| 2 | Diseño de interfaces de usuario – Frontend | laboratorio | 8 | 8 | 0 | 0 | ▰▰▰▰▰▰▰▰▰▰ 100 % |
| 2 | Estadística y probabilidad | pizarra | 9 | 9 | 0 | 0 | ▰▰▰▰▰▰▰▰▰▰ 100 % |
| 2 | Habilidades comunicativas II | taller | 9 | 9 | 0 | 0 | ▰▰▰▰▰▰▰▰▰▰ 100 % |
| 2 | Inglés Técnico II | idiomas | 9 | 9 | 0 | 0 | ▰▰▰▰▰▰▰▰▰▰ 100 % |
| 2 | Programación Web I – Backend | laboratorio | 8 | 8 | 0 | 0 | ▰▰▰▰▰▰▰▰▰▰ 100 % |
| 3 | Innovación y emprendimiento digital | taller | 8 | 8 | 0 | 0 | ▰▰▰▰▰▰▰▰▰▰ 100 % |
| 3 | Programación Web II – Backend | laboratorio | 9 | 0 | 0 | 9 | ▱▱▱▱▱▱▱▱▱▱ 0 % |
| 3 | Proyecto Web | laboratorio | 9 | 0 | 0 | 9 | ▱▱▱▱▱▱▱▱▱▱ 0 % |
| 3 | Seguridad en Aplicaciones Web | laboratorio | 14 | 14 | 0 | 0 | ▰▰▰▰▰▰▰▰▰▰ 100 % |
| 3 | Servicios de computación en la nube | sala | 9 | 0 | 0 | 9 | ▱▱▱▱▱▱▱▱▱▱ 0 % |

### Tecnólogo

| Semestre | Materia | Familia | OVAs | Hechos | En borrador | Pendientes | Avance |
|---:|---|---|---:|---:|---:|---:|---|
| 1 | Álgebra Lineal | pizarra | 9 | 9 | 0 | 0 | ▰▰▰▰▰▰▰▰▰▰ 100 % |
| 1 | Aprendizaje autónomo | taller | 12 | 12 | 0 | 0 | ▰▰▰▰▰▰▰▰▰▰ 100 % |
| 1 | Arquitectura de sistemas de información | sala | 9 | 9 | 0 | 0 | ▰▰▰▰▰▰▰▰▰▰ 100 % |
| 1 | Competencias comunicativas | taller | 9 | 9 | 0 | 0 | ▰▰▰▰▰▰▰▰▰▰ 100 % |
| 1 | Fundamentos matemáticos | pizarra | 9 | 9 | 0 | 0 | ▰▰▰▰▰▰▰▰▰▰ 100 % |
| 1 | Introducción a la lógica de programación | laboratorio | 9 | 9 | 0 | 0 | ▰▰▰▰▰▰▰▰▰▰ 100 % |
| 2 | Base de datos 1 | laboratorio | 12 | 12 | 0 | 0 | ▰▰▰▰▰▰▰▰▰▰ 100 % |
| 2 | Electiva libre 1 | laboratorio | 10 | 10 | 0 | 0 | ▰▰▰▰▰▰▰▰▰▰ 100 % |
| 2 | Estadística | pizarra | 9 | 0 | 0 | 9 | ▱▱▱▱▱▱▱▱▱▱ 0 % |
| 2 | Inglés 1 | idiomas | 12 | 12 | 0 | 0 | ▰▰▰▰▰▰▰▰▰▰ 100 % |
| 2 | Programación orientada a objetos | laboratorio | 12 | 12 | 0 | 0 | ▰▰▰▰▰▰▰▰▰▰ 100 % |
| 2 | Requerimientos de sistemas de información | taller | 12 | 12 | 0 | 0 | ▰▰▰▰▰▰▰▰▰▰ 100 % |
| 3 | Bases de Datos II | laboratorio | 12 | 12 | 0 | 0 | ▰▰▰▰▰▰▰▰▰▰ 100 % |
| 3 | Electiva Libre II | laboratorio | 1 | 1 | 0 | 0 | ▰▰▰▰▰▰▰▰▰▰ 100 % |
| 3 | estructuras de datos | sin asignar | 8 | 8 | 0 | 0 | ▰▰▰▰▰▰▰▰▰▰ 100 % |
| 3 | Inglés 2 | idiomas | 12 | 12 | 0 | 0 | ▰▰▰▰▰▰▰▰▰▰ 100 % |
| 3 | metodologia de desarrollo de software | sin asignar | 12 | 12 | 0 | 0 | ▰▰▰▰▰▰▰▰▰▰ 100 % |
| 3 | metodologia de la investigacion | taller | 12 | 12 | 0 | 0 | ▰▰▰▰▰▰▰▰▰▰ 100 % |

## Detalle por OVA

Abre una materia para ver el estado de cada OVA.

### Técnico

<details>
<summary>Semestre 1 · Aprendizaje autónomo · 0 de 12</summary>

| Unidad | OVA | Carpeta | Estado |
|---:|---|---|---|
| 1 | Aprendizaje autónomo — Unidad 1, Tema 1 | `tema-1` | Pendiente |
| 1 | Aprendizaje autónomo — Unidad 1, Tema 2 | `tema-2` | Pendiente |
| 1 | Aprendizaje autónomo — Unidad 1, Tema 3 | `tema-3` | Pendiente |
| 1 | Aprendizaje autónomo — Unidad 1, Tema 4 | `tema-4` | Pendiente |
| 2 | Aprendizaje autónomo — Unidad 2, Tema 1 | `tema-1` | Pendiente |
| 2 | Aprendizaje autónomo — Unidad 2, Tema 2 | `tema-2` | Pendiente |
| 2 | Aprendizaje autónomo — Unidad 2, Tema 3 | `tema-3` | Pendiente |
| 2 | Aprendizaje autónomo — Unidad 2, Tema 4 | `tema-4` | Pendiente |
| 3 | Aprendizaje autónomo — Unidad 3, Tema 1 | `tema-1` | Pendiente |
| 3 | Aprendizaje autónomo — Unidad 3, Tema 2 | `tema-2` | Pendiente |
| 3 | Aprendizaje autónomo — Unidad 3, Tema 3 | `tema-3` | Pendiente |
| 3 | Aprendizaje autónomo — Unidad 3, Tema 4 | `tema-4` | Pendiente |

</details>

<details>
<summary>Semestre 1 · Fundamentos de programación · 0 de 9</summary>

| Unidad | OVA | Carpeta | Estado |
|---:|---|---|---|
| 1 | 🧩 Concepto de algoritmo | `concepto-de-algoritmo` | Pendiente |
| 1 | 🔀 Estructuras de control | `estructuras-de-control` | Pendiente |
| 1 | 🔍 Identificación y análisis de problemas | `identificacion-analisis-problemas` | Pendiente |
| 2 | 🔁 Bucles Iterativos | `bucles-iterativos` | Pendiente |
| 2 | 🎛️ Control de Ciclos | `control-de-ciclos` | Pendiente |
| 2 | 🧠 Resolución de Problemas con Ciclos | `resolucion-problemas-ciclos` | Pendiente |
| 3 | 📐 Estándares de Representación | `estandares-de-representacion` | Pendiente |
| 3 | 🧩 Modularidad y Patrones de Uso Frecuente | `modularidad-patrones-uso-frecuente` | Pendiente |
| 3 | 🔍 Pruebas de Escritorio y Verificación | `pruebas-escritorio-verificacion` | Pendiente |

</details>

<details>
<summary>Semestre 1 · Habilidades comunicativas I · 0 de 9</summary>

| Unidad | OVA | Carpeta | Estado |
|---:|---|---|---|
| 1 | Recurso Educativo Digital (RED) | `unidad1-tema1` | Pendiente |
| 1 | Recurso Educativo Digital (RED) | `unidad1-tema2` | Pendiente |
| 1 | Recurso Educativo Digital (RED) | `unidad1-tema3` | Pendiente |
| 2 | Técnicas de oratoria y expresión oral | `unidad2-tema1` | Pendiente |
| 2 | Presentaciones efectivas en público | `unidad2-tema2` | Pendiente |
| 2 | Uso de medios audiovisuales en presentaciones | `unidad2-tema3` | Pendiente |
| 3 | Técnicas de oratoria y expresión oral | `unidad3-tema1` | Pendiente |
| 3 | Técnicas de oratoria y expresión oral | `unidad3-tema2` | Pendiente |
| 3 | Técnicas de oratoria y expresión oral | `unidad3-tema3` | Pendiente |

</details>

<details>
<summary>Semestre 1 · Inglés Técnico I · 9 de 9</summary>

| Unidad | OVA | Carpeta | Estado |
|---:|---|---|---|
| 1 | Daily Routine Vocabulary | `daily-routine-vocabulary` | Migrado |
| 1 | Frequency Expressions & Habits | `frequency-expressions-habits` | Migrado |
| 1 | Simple Present | `simple-present` | Migrado |
| 2 | Modal Verbs & Process Structures | `modal-verbs-process-structures` | Migrado |
| 2 | Technical Vocabulary - Algorithms | `technical-vocabulary-algorithms` | Migrado |
| 3 | Comparative Structures for Describing Emerging Technologies | `comparative-structures` | Migrado |
| 3 | Emerging Technologies | `emerging-technologies` | Migrado |
| 4 | Future Possibilities with May, Might and Could | `future-possibilities-may-might-could` | Migrado |
| 4 | Simple Future and Predictions | `simple-future-predictions` | Migrado |

</details>

<details>
<summary>Semestre 1 · Introducción a la programación web · 0 de 9</summary>

| Unidad | OVA | Carpeta | Estado |
|---:|---|---|---|
| 1 | Recurso Educativo Digital (RED) | `css-basico-selectores-y-propiedades` | Pendiente |
| 1 | Recurso Educativo Digital (RED) | `diseno-responsivo-con-css` | Pendiente |
| 1 | Elementos y etiquetas HTML | `elementos-y-etiquetas-html` | Pendiente |
| 1 | Recurso Educativo Digital (RED) | `introduccion-a-flexbox-y-grid-layout` | Pendiente |
| 2 | DOM en JavaScript | `dom` | Pendiente |
| 2 | Eventos y Funciones en JavaScript | `eventos-funciones` | Pendiente |
| 2 | Validación de Formularios en JavaScript | `formularios` | Pendiente |
| 2 | Fundamentos de JavaScript | `fundamentos` | Pendiente |
| 3 | Eventos y Funciones en JavaScript | `proyecto-final` | Pendiente |

</details>

<details>
<summary>Semestre 1 · Matemática Básica · 10 de 10</summary>

| Unidad | OVA | Carpeta | Estado |
|---:|---|---|---|
| 1 | Ecuaciones y desigualdades lineales | `ecuaciones` | Migrado |
| 1 | Funciones matemáticas | `funciones` | Migrado |
| 1 | Sistemas de ecuaciones lineales | `sistemas-ecuaciones-lineales` | Migrado |
| 2 | Diagramas de Venn | `diagramas-de-venn` | Migrado |
| 2 | Operaciones con conjuntos y relaciones | `operaciones-conjuntos-relaciones` | Migrado |
| 2 | Principios de lógica proposicional | `proposiciones-logicas` | Migrado |
| 2 | Tablas de verdad | `tablas-de-verdad` | Migrado |
| 3 | Propiedades de los números reales y complejos | `numeros-reales-complejos` | Migrado |
| 3 | Series aritméticas y geométricas | `series-aritmeticas-geometricas` | Migrado |
| 3 | Sucesiones matemáticas | `sucesiones` | Migrado |

</details>

<details>
<summary>Semestre 2 · Base de datos · 8 de 8</summary>

| Unidad | OVA | Carpeta | Estado |
|---:|---|---|---|
| 1 | Conceptos básicos de bases de datos y SGBD | `conceptos-basicos-bases-datos-sgbd` | Migrado |
| 1 | Modelo entidad-relación | `modelo-entidad-relacion` | Migrado |
| 1 | Normalización e introducción a modelos SQL / NoSQL | `normalizacion-sql-nosql` | Migrado |
| 2 | Sentencias DDL (CREATE, ALTER, DROP) | `tema-1` | Migrado |
| 2 | Sentencias DML y operaciones CRUD | `tema-2` | Migrado |
| 3 | Conexión de aplicaciones con bases de datos | `tema-1` | Migrado |
| 3 | Construcción de endpoints API para CRUD | `tema-2` | Migrado |
| 3 | Seguridad básica: validaciones e inyección SQL | `tema-3` | Migrado |

</details>

<details>
<summary>Semestre 2 · Diseño de interfaces de usuario – Frontend · 8 de 8</summary>

| Unidad | OVA | Carpeta | Estado |
|---:|---|---|---|
| 1 | Accesibilidad web | `accesibilidad-web` | Migrado |
| 1 | Consistencia visual, recorrido del usuario y puntos de dolor | `consistencia-visual-recorrido-usuario` | Migrado |
| 1 | Diseño y usabilidad | `principios-diseno-usabilidad` | Migrado |
| 2 | Brief, requerimientos y público objetivo | `di-und-2-1` | Migrado |
| 2 | Guía de estilos | `di-und-2-2` | Migrado |
| 2 | Wireframes y prototipos | `di-und-2-3` | Migrado |
| 3 | Fundamentos visuales del diseño de interfaz | `di-und-3-1` | Migrado |
| 3 | Diseño responsivo | `di-und-3-2` | Migrado |

</details>

<details>
<summary>Semestre 2 · Estadística y probabilidad · 9 de 9</summary>

| Unidad | OVA | Carpeta | Estado |
|---:|---|---|---|
| 1 | Conceptos fundamentales de estadística | `conceptos-fundamentales-estadistica` | Migrado |
| 1 | Medidas de tendencia central y dispersión | `medidas-tendencia-central-dispersion` | Migrado |
| 1 | Organización y presentación de datos | `organizacion-presentacion-datos` | Migrado |
| 2 | Conceptos y reglas de probabilidad | `conceptos-reglas-probabilidad` | Migrado |
| 2 | Distribuciones de probabilidad | `distribuciones-probabilidad` | Migrado |
| 2 | Leyes de adición y multiplicación | `leyes-adicion-multiplicacion` | Migrado |
| 3 | Correlación y regresión lineal simple | `correlacion-regresion-lineal` | Migrado |
| 3 | Estimación puntual e intervalos de confianza | `estimacion-intervalos-confianza` | Migrado |
| 3 | Pruebas de hipótesis estadísticas | `pruebas-hipotesis` | Migrado |

</details>

<details>
<summary>Semestre 2 · Habilidades comunicativas II · 9 de 9</summary>

| Unidad | OVA | Carpeta | Estado |
|---:|---|---|---|
| 1 | Comunicación técnica y estructuración de documentos técnicos | `comunicacion-tecnica-documentos-tecnicos` | Migrado |
| 1 | Lenguaje técnico, precisión terminológica y coherencia textual | `lenguaje-tecnico-precision-terminologica` | Migrado |
| 1 | Uso de plantillas, normas básicas de estilo y práctica de documentación técnica | `plantillas-normas-estilo-documentacion` | Migrado |
| 2 | Comunicación en entornos digitales | `comunicacion-entornos-digitales` | Migrado |
| 2 | Comunicación visual y presentaciones efectivas | `comunicacion-visual-presentaciones` | Migrado |
| 2 | Netiqueta, identidad digital y seguridad comunicativa | `netiqueta-identidad-digital-seguridad` | Migrado |
| 3 | Argumentación oral y escrita | `argumentacion-oral-escrita` | Migrado |
| 3 | Comunicación efectiva en equipos interdisciplinarios | `comunicacion-efectiva-equipos-interdisciplinarios` | Migrado |
| 3 | Técnicas de persuasión ética y comunicación asertiva | `persuasion-etica-comunicacion-asertiva` | Migrado |

</details>

<details>
<summary>Semestre 2 · Inglés Técnico II · 9 de 9</summary>

| Unidad | OVA | Carpeta | Estado |
|---:|---|---|---|
| 1 | Job Roles & Workplace Vocabulary | `job-roles-workplace-vocabulary` | Migrado |
| 1 | Present Continuous for Technical Work Activities | `present-continuous-technical-work` | Migrado |
| 1 | Technical Instructions and Imperatives | `technical-instructions-imperatives` | Migrado |
| 2 | Comparatives & Superlatives in Technology | `comparatives-superlatives` | Migrado |
| 2 | Past Simple for Incident Reports & Completed Tasks | `past-simple-incident-reports` | Migrado |
| 2 | Sequencing Expressions for Technical Processes | `sequencing-expressions` | Migrado |
| 3 | Describing Technological Trends | `describing-technological-trends` | Migrado |
| 3 | Future Continuous & Future Plans in Technology | `future-continuous-plans` | Migrado |
| 3 | Modal Verbs for Technical Recommendations | `modal-verbs` | Migrado |

</details>

<details>
<summary>Semestre 2 · Programación Web I – Backend · 8 de 8</summary>

| Unidad | OVA | Carpeta | Estado |
|---:|---|---|---|
| 1 | API REST | `api-rest` | Migrado |
| 1 | Consumo de APIs | `consumo-de-apis` | Migrado |
| 1 | Definición de API | `definicion-de-api` | Migrado |
| 2 | CRUD + Base de Datos | `crud-base-datos` | Migrado |
| 2 | Introducción a Node.js | `introduccion-nodejs` | Migrado |
| 3 | Consumo de APIs desde React | `react-consumo-apis` | Migrado |
| 3 | Interacción y actualización de datos: estado, eventos, hooks básicos | `react-interaccion` | Migrado |
| 3 | Introducción a React y visualización de datos | `react-visualizar-datos` | Migrado |

</details>

<details>
<summary>Semestre 3 · Innovación y emprendimiento digital · 8 de 8</summary>

| Unidad | OVA | Carpeta | Estado |
|---:|---|---|---|
| 1 | Creatividad e innovación para resolver problemas | `creatividad-innovacion-resolver-problemas` | Migrado |
| 1 | Diseño de la propuesta de valor | `diseno-propuesta-de-valor` | Migrado |
| 1 | Transformación digital y tendencias tecnológicas | `transformacion-digital-tendencias-tecnologicas` | Migrado |
| 2 | Gestión ágil de proyectos con Scrum | `gestion-agil-proyectos-scrum` | Migrado |
| 2 | Lean Startup y Lean Canvas | `lean-startup-lean-canvas` | Migrado |
| 2 | Marketing digital y branding | `marketing-digital-branding` | Migrado |
| 3 | Control y generación de versiones | `control-generacion-versiones` | Migrado |
| 3 | Validación y presentación pitch elevator del MVP | `validacion-pitch-elevator-mvp` | Migrado |

</details>

<details>
<summary>Semestre 3 · Programación Web II – Backend · 0 de 9</summary>

| Unidad | OVA | Carpeta | Estado |
|---:|---|---|---|
| 1 | Acceso Avanzado a Datos | `acceso-avanzado-datos` | Pendiente |
| 1 | Refactorización de APIs - Arquitectura por Capas | `refactorizacion-apis` | Pendiente |
| 1 | Ruteo Avanzado y Middlewares | `ruteo-avanzado-middlewares` | Pendiente |
| 2 | Autenticación y autorización en APIs | `autenticacion-autorizacion-apis` | Pendiente |
| 2 | Protección de la API: CORS, rate limiting, consultas parametrizadas y manejo seguro de errores | `proteccion-api` | Pendiente |
| 2 | Validación y sanitización de datos en APIs | `validacion-sanitizacion-apis` | Pendiente |
| 3 | Arquitectura backend organizada - Capas, módulos y patrones simples | `arquitectura-capas-modulos-patrones` | Pendiente |
| 3 | Documentación y Despliegue | `documentacion-despliegue` | Pendiente |
| 3 | Pruebas de la API | `pruebas-api` | Pendiente |

</details>

<details>
<summary>Semestre 3 · Proyecto Web · 0 de 9</summary>

| Unidad | OVA | Carpeta | Estado |
|---:|---|---|---|
| 1 | Identificación del problema, necesidad y usuarios objetivo | `identificacion-problema-necesidad-usuarios` | Pendiente |
| 1 | Objetivos, requerimientos, alcance y entregables | `objetivos-requerimientos-alcance-entregables` | Pendiente |
| 1 | Plan de trabajo, roles, tiempos, herramientas de gestión y control de versiones | `plan-trabajo-roles-herramientas-control-versiones` | Pendiente |
| 2 | Diseño UX/UI, wireframes, prototipos y guía de estilos | `diseno-ux-ui-wireframes-prototipos` | Pendiente |
| 2 | JavaScript, validación de formularios y consumo simple de APIs | `javascript-validacion-formularios-consumo-apis` | Pendiente |
| 2 | Maquetación HTML5, CSS, Flexbox, Grid y diseño responsivo | `maquetacion-html5-css-flexbox-grid-responsivo` | Pendiente |
| 3 | Integración Frontend-Backend y Autenticación | `integracion-frontend-backend-autenticacion` | Pendiente |
| 3 | Modelo de Datos, CRUD y API Backend | `modelo-datos-crud-api-backend` | Pendiente |
| 3 | Pruebas, Documentación y Despliegue | `pruebas-documentacion-despliegue` | Pendiente |

</details>

<details>
<summary>Semestre 3 · Seguridad en Aplicaciones Web · 14 de 14</summary>

| Unidad | OVA | Carpeta | Estado |
|---:|---|---|---|
| 1 | Autenticación, autorización y gestión de sesiones | `autenticacion-autorizacion-sesiones` | Migrado |
| 1 | Buenas prácticas básicas de seguridad | `buenas-practicas-seguridad` | Migrado |
| 1 | Conceptos fundamentales de seguridad web | `conceptos-fundamentales-seguridad-web` | Migrado |
| 1 | OWASP Top 10 | `owasp-top-10` | Migrado |
| 2 | Autorización y control de acceso en APIs | `autorizacion-control-acceso-apis` | Migrado |
| 2 | Consultas preparadas y manejo seguro de bases de datos | `consultas-preparadas-manejo-seguro-bd` | Migrado |
| 2 | Manejo de errores y respuestas HTTP | `manejo-errores-respuestas-http` | Migrado |
| 2 | Prevención de inyección SQL y NoSQL | `prevencion-inyeccion-sql-nosql` | Migrado |
| 2 | Validación y sanitización de datos | `validacion-sanitizacion-datos` | Migrado |
| 3 | Configuración segura de servidores web | `configuracion-segura-servidores-web` | Migrado |
| 3 | HTTPS/TLS y certificados digitales | `https-tls-certificados-digitales` | Migrado |
| 3 | Monitoreo, auditoría y registro de eventos | `monitoreo-auditoria-registro-eventos` | Migrado |
| 3 | Respuesta a incidentes y planes de recuperación | `respuesta-incidentes-planes-recuperacion` | Migrado |
| 3 | Seguridad en la nube (IaaS, PaaS, SaaS) | `seguridad-nube-iaas-paas-saas` | Migrado |

</details>

<details>
<summary>Semestre 3 · Servicios de computación en la nube · 0 de 9</summary>

| Unidad | OVA | Carpeta | Estado |
|---:|---|---|---|
| 1 | Cómo se estructura una app en la nube | `estructura-de-una-app-en-la-nube` | Pendiente |
| 1 | ¿Qué es la nube? Conceptos y modelos de servicio | `que-es-la-nube` | Pendiente |
| 1 | Tipos de nube, regiones y disponibilidad | `tipos-de-nube-regiones-y-disponibilidad` | Pendiente |
| 2 | Bases de datos y redes en la nube | `bases-de-datos-y-redes` | Pendiente |
| 2 | Identidad, accesos y seguridad en la nube | `identidad-accesos-y-seguridad` | Pendiente |
| 2 | Servicios de cómputo y almacenamiento en la nube | `servicios-de-computo-y-almacenamiento` | Pendiente |
| 3 | Arquitectura y despliegue en la nube | `arquitectura-y-despliegue` | Pendiente |
| 3 | Integración con bases de datos y exposición segura | `integracion-bd-y-exposicion-segura` | Pendiente |
| 3 | Monitoreo, escalado y control de costos | `monitoreo-escalado-y-costos` | Pendiente |

</details>

### Tecnólogo

<details>
<summary>Semestre 1 · Álgebra Lineal · 9 de 9</summary>

| Unidad | OVA | Carpeta | Estado |
|---:|---|---|---|
| 1 | Álgebra lineal para desarrolladores | `algebra-lineal-desarrolladores` | Migrado |
| 1 | Operaciones con vectores y matrices | `operaciones-vectores-matrices` | Migrado |
| 1 | Vectores y matrices en el desarrollo de software | `vectores-matrices` | Migrado |
| 2 | Método de Gauss y Gauss-Jordan | `gauss-gauss-jordan` | Migrado |
| 2 | Matrices inversas y determinantes | `matrices-inversas-determinantes` | Migrado |
| 2 | Sistemas de ecuaciones lineales | `sistemas-ecuaciones-lineales` | Migrado |
| 3 | Descomposiciones y aplicaciones del álgebra lineal | `descomposiciones-aplicaciones` | Migrado |
| 3 | Estructura espectral de matrices | `estructura-espectral-matrices` | Migrado |
| 3 | Transformaciones lineales y su representación matricial | `transformaciones-lineales` | Migrado |

</details>

<details>
<summary>Semestre 1 · Aprendizaje autónomo · 12 de 12</summary>

| Unidad | OVA | Carpeta | Estado |
|---:|---|---|---|
| 1 | Concepto de Aprendizaje Autónomo | `tema-1` | Migrado |
| 1 | Metacognición y autorregulación del aprendizaje | `tema-2` | Migrado |
| 1 | Planificación del aprendizaje | `tema-3` | Migrado |
| 1 | Gestión de recursos para el aprendizaje | `tema-4` | Migrado |
| 2 | Introducción al Pensamiento Crítico | `tema-1` | Migrado |
| 2 | Reflexión continua sobre el aprendizaje | `tema-2` | Migrado |
| 2 | Evaluación del progreso en el aprendizaje | `tema-3` | Migrado |
| 2 | Autoevaluación y mejora continua | `tema-4` | Migrado |
| 3 | Introducción a las Fuentes de Información | `tema-1` | Migrado |
| 3 | Herramientas digitales para la autoformación | `tema-2` | Migrado |
| 3 | Evaluación de la fiabilidad de las fuentes | `tema-3` | Migrado |
| 3 | Estrategias de aprendizaje continuo | `tema-4` | Migrado |

</details>

<details>
<summary>Semestre 1 · Arquitectura de sistemas de información · 9 de 9</summary>

| Unidad | OVA | Carpeta | Estado |
|---:|---|---|---|
| 1 | Fundamentos de arquitectura de sistemas | `fundamentos-arquitectura-sistemas` | Migrado |
| 1 | Principios de sistemas reactivos | `principios-sistemas-reactivos` | Migrado |
| 1 | Tendencias actuales en arquitectura de sistemas | `tendencias-arquitectura-sistemas` | Migrado |
| 2 | CI/CD con GitHub Actions | `ci-cd-github-actions` | Migrado |
| 2 | Contenedores (Docker) | `contenedores-docker` | Migrado |
| 2 | Microservicios y API REST | `microservicios-api-rest` | Migrado |
| 3 | Alta disponibilidad y resiliencia | `alta-disponibilidad-resiliencia` | Migrado |
| 3 | Rendimiento y escalabilidad | `rendimiento-escalabilidad` | Migrado |
| 3 | Seguridad en arquitecturas | `seguridad-arquitecturas` | Migrado |

</details>

<details>
<summary>Semestre 1 · Competencias comunicativas · 9 de 9</summary>

| Unidad | OVA | Carpeta | Estado |
|---:|---|---|---|
| 1 | Estructura de informes y documentos técnicos | `estructura-informes-documentos-tecnicos` | Migrado |
| 1 | Revisión y corrección de textos | `revision-correccion-textos` | Migrado |
| 1 | Técnicas de redacción clara y concisa | `tecnicas-redaccion-clara-concisa` | Migrado |
| 2 | Uso de medios audiovisuales en presentaciones | `medios-audiovisuales-presentaciones` | Migrado |
| 2 | Presentaciones efectivas en público | `presentaciones-efectivas-publico` | Migrado |
| 2 | Técnicas de oratoria y expresión oral | `tecnicas-oratoria-expresion-oral` | Migrado |
| 3 | Comunicación asertiva y resolución de conflictos | `comunicacion-asertiva-resolucion-conflictos` | Migrado |
| 3 | Habilidades de escucha activa | `habilidades-escucha-activa` | Migrado |
| 3 | Trabajo colaborativo en equipos | `trabajo-colaborativo-equipos` | Migrado |

</details>

<details>
<summary>Semestre 1 · Fundamentos matemáticos · 9 de 9</summary>

| Unidad | OVA | Carpeta | Estado |
|---:|---|---|---|
| 1 | Ecuaciones y desigualdades en software | `ecuaciones-desigualdades` | Migrado |
| 1 | Funciones para el desarrollo de software | `funciones` | Migrado |
| 1 | Sistemas de ecuaciones en software | `sistemas-ecuaciones` | Migrado |
| 2 | Diagramas de Venn | `diagramas-de-venn` | Migrado |
| 2 | Lógica proposicional y tablas de verdad | `logica-proposicional-tablas-verdad` | Migrado |
| 2 | Operaciones con conjuntos y relaciones | `operaciones-conjuntos-relaciones` | Migrado |
| 3 | Propiedades de los números reales y complejos | `numeros-reales-complejos` | Migrado |
| 3 | Series aritméticas y geométricas | `series-aritmeticas-geometricas` | Migrado |
| 3 | Sucesiones y límites | `sucesiones-limites` | Migrado |

</details>

<details>
<summary>Semestre 1 · Introducción a la lógica de programación · 9 de 9</summary>

| Unidad | OVA | Carpeta | Estado |
|---:|---|---|---|
| 1 | Concepto de algoritmo y su importancia | `concepto-algoritmo-importancia` | Migrado |
| 1 | Estructura secuencial y condicional | `estructura-secuencial-condicional` | Migrado |
| 1 | Identificación de problemas y soluciones lógicas | `identificacion-problemas-soluciones-logicas` | Migrado |
| 2 | Bucles: ciclos FOR y WHILE | `bucles-ciclos-for-while` | Migrado |
| 2 | Estructuras repetitivas y su aplicación | `estructuras-repetitivas-aplicacion` | Migrado |
| 2 | Problemas de repetición en algoritmos | `problemas-repeticion-algoritmos` | Migrado |
| 3 | Diagramas de flujo y pseudocódigo | `diagramas-flujo-pseudocodigo` | Migrado |
| 3 | Modularidad y patrones algorítmicos | `programacion-estructurada-modularidad` | Migrado |
| 3 | Pruebas de escritorio | `pruebas-de-escritorio` | Migrado |

</details>

<details>
<summary>Semestre 2 · Base de datos 1 · 12 de 12</summary>

| Unidad | OVA | Carpeta | Estado |
|---:|---|---|---|
| 1 | Dato e información | `tema-1` | Migrado |
| 1 | Modelo entidad-relación | `tema-2` | Migrado |
| 1 | Cardinalidad, claves y restricciones | `tema-3` | Migrado |
| 1 | Levantamiento de requerimientos de datos | `tema-4` | Migrado |
| 2 | Tablas, tuplas, atributos y dominios | `tema-1` | Migrado |
| 2 | Claves primarias y foráneas | `tema-2` | Migrado |
| 2 | Integridad referencial | `tema-3` | Migrado |
| 2 | Normalización: 1FN, 2FN y 3FN | `tema-4` | Migrado |
| 3 | DDL: CREATE, ALTER y DROP | `tema-1` | Migrado |
| 3 | DML: INSERT, UPDATE y DELETE | `tema-2` | Migrado |
| 3 | SELECT: consultas, filtros y funciones | `tema-3` | Migrado |
| 3 | JOIN: consultas entre tablas | `tema-4` | Migrado |

</details>

<details>
<summary>Semestre 2 · Electiva libre 1 · 10 de 10</summary>

| Unidad | OVA | Carpeta | Estado |
|---:|---|---|---|
| 1 | Terminal, shell y estructura general de GNU/Linux | `el-und-1-1` | Migrado |
| 1 | Comandos de navegación: pwd, ls, cd y tree | `el-und-1-2` | Migrado |
| 1 | man, --help, documentación e IA responsable | `el-und-1-3` | Migrado |
| 2 | Creación, copia, movimiento y eliminación de archivos | `el-und-2-1` | Migrado |
| 2 | Redireccionamiento, tuberías y filtros | `el-und-2-2` | Migrado |
| 2 | Permisos, usuarios, chmod, procesos y servicios | `el-und-2-3` | Migrado |
| 3 | Variables, parámetros y lectura en Bash | `el-und-3-1` | Migrado |
| 3 | Condicionales, ciclos y funciones en Bash | `el-und-3-2` | Migrado |
| 3 | Scripts para respaldos y diagnóstico del sistema | `el-und-3-3` | Migrado |
| 3 | Prompting técnico y uso responsable de IA | `el-und-3-4` | Migrado |

</details>

<details>
<summary>Semestre 2 · Estadística · 0 de 9</summary>

| Unidad | OVA | Carpeta | Estado |
|---:|---|---|---|
| 1 | Medidas de Tendencia Central y Dispersión | `medidas-tendencia-dispersion` | Pendiente |
| 1 | Población, Muestra y Variables | `poblacion-muestra-variables` | Pendiente |
| 1 | Tablas de Frecuencia y Visualización de Datos | `tablas-frecuencia` | Pendiente |
| 2 | Aplicaciones de la Probabilidad en Pruebas, Errores y Sistemas | `aplicaciones-probabilidad` | Pendiente |
| 2 | Experimentos Aleatorios, Eventos y Espacio Muestral | `experimentos-aleatorios` | Pendiente |
| 2 | Probabilidad Condicional e Independencia | `probabilidad-condicional` | Pendiente |
| 3 | Intervalos de Confianza | `intervalos-de-confianza` | Pendiente |
| 3 | Muestreo y Estimación Puntual | `muestreo-estimacion` | Pendiente |
| 3 | Pruebas de Hipótesis | `pruebas-de-hipotesis` | Pendiente |

</details>

<details>
<summary>Semestre 2 · Inglés 1 · 12 de 12</summary>

| Unidad | OVA | Carpeta | Estado |
|---:|---|---|---|
| 1 | Greetings, Introductions and Personal Information | `greetings-introductions-personal-information` | Migrado |
| 1 | Numbers, Dates, Schedules and Classroom Expressions | `numbers-dates-schedules-classroom-expressions` | Migrado |
| 1 | University, Digital Tools and Device Vocabulary | `university-digital-tools-device-vocabulary` | Migrado |
| 1 | Verb To Be, Pronouns and Possessive Adjectives | `verb-to-be-pronouns-possessive-adjectives` | Migrado |
| 2 | Adverbs of Frequency | `adverbs-of-frequency` | Migrado |
| 2 | Reading Simple Technical Instructions | `reading-simple-technical-instructions` | Migrado |
| 2 | The Simple Present Tense | `simple-present-tense` | Migrado |
| 2 | Study Habits and Autonomous Learning Vocabulary | `study-habits-autonomous-learning-vocabulary` | Migrado |
| 3 | Describing Apps and Websites | `describing-apps-and-websites` | Migrado |
| 3 | Imperatives and Instructions | `imperatives-and-instructions` | Migrado |
| 3 | Reading Technical Documentation | `reading-technical-documentation` | Migrado |
| 3 | Common Software and Programming Vocabulary | `software-programming-vocabulary` | Migrado |

</details>

<details>
<summary>Semestre 2 · Programación orientada a objetos · 12 de 12</summary>

| Unidad | OVA | Carpeta | Estado |
|---:|---|---|---|
| 1 | Abstracción y encapsulamiento | `abstraccion-encapsulamiento` | Migrado |
| 1 | Clases, objetos, atributos, métodos y constructores | `clases-objetos-atributos-metodos-constructores` | Migrado |
| 1 | Diagramas de clases y modelado de entidades | `diagramas-clases-modelado-entidades` | Migrado |
| 1 | Paradigmas de programación y pensamiento orientado a objetos | `paradigmas-programacion-pensamiento-orientado-objetos` | Migrado |
| 2 | Asociación, agregación y composición | `asociacion-agregacion-composicion` | Migrado |
| 2 | Herencia y reutilización de código | `herencia-reutilizacion-codigo` | Migrado |
| 2 | Polimorfismo e interfaces básicas | `polimorfismo-interfaces-basicas` | Migrado |
| 2 | Sobrecarga y sobreescritura de métodos | `sobrecarga-sobreescritura-metodos` | Migrado |
| 3 | Documentación y entrega del proyecto | `documentacion-entrega-proyecto` | Migrado |
| 3 | Manejo de errores y validación de datos | `errores-validacion-datos` | Migrado |
| 3 | Principios SOLID introductorios | `principios-solid` | Migrado |
| 3 | Pruebas unitarias introductorias | `pruebas-unitarias-java` | Migrado |

</details>

<details>
<summary>Semestre 2 · Requerimientos de sistemas de información · 12 de 12</summary>

| Unidad | OVA | Carpeta | Estado |
|---:|---|---|---|
| 1 | Sistemas de información y rol del analista | `tema-1` | Migrado |
| 1 | Stakeholders, usuarios y necesidades | `tema-2` | Migrado |
| 1 | Técnicas de levantamiento de información | `tema-3` | Migrado |
| 1 | Definición del problema, objetivos y alcance | `tema-4` | Migrado |
| 2 | Requerimientos de software | `tema-1` | Migrado |
| 2 | Historias de usuario y criterios de aceptación | `tema-2` | Migrado |
| 2 | Casos de uso UML | `tema-3` | Migrado |
| 2 | Priorización y gestión de cambios | `tema-4` | Migrado |
| 3 | Validación y verificación de requerimientos | `tema-1-validacion-y-verificacion-de-equerimientos` | Migrado |
| 3 | Prototipos de baja fidelidad | `tema-2-prototipos-baja-fidelidad` | Migrado |
| 3 | Diagramas de casos de uso y actividades | `tema-3-diagramas-de-casos-de-uso-y-actividades` | Migrado |
| 3 | Trazabilidad hacia diseño y pruebas | `tema-4-trazabilidad-hacia-diseno-y-pruebas` | Migrado |

</details>

<details>
<summary>Semestre 3 · Bases de Datos II · 12 de 12</summary>

| Unidad | OVA | Carpeta | Estado |
|---:|---|---|---|
| 1 | Agregación, GROUP BY y HAVING | `agregacion-group-by-having` | Nuevo |
| 1 | Combinaciones múltiples: INNER, LEFT, RIGHT y FULL JOIN | `combinaciones-multiples-join` | Nuevo |
| 1 | Subconsultas y expresiones de tabla comunes (CTE) | `subconsultas-y-cte` | Nuevo |
| 1 | Vistas, índices y planes de ejecución | `vistas-indices-y-planes-de-ejecucion` | Nuevo |
| 2 | Control de concurrencia, niveles de aislamiento y bloqueos | `concurrencia-aislamiento-y-bloqueos` | Nuevo |
| 2 | Disparadores (triggers) para reglas de negocio y auditoría | `disparadores-reglas-y-auditoria` | Nuevo |
| 2 | Procedimientos almacenados y funciones | `procedimientos-almacenados-y-funciones` | Nuevo |
| 2 | Transacciones y propiedades ACID | `transacciones-y-propiedades-acid` | Nuevo |
| 3 | Bases de datos NoSQL: documental, clave-valor, columnar y de grafos | `bases-de-datos-nosql` | Nuevo |
| 3 | Copias de seguridad y recuperación | `copias-de-seguridad-y-recuperacion` | Nuevo |
| 3 | Protección de datos personales y buenas prácticas de seguridad | `proteccion-de-datos-personales-y-seguridad` | Nuevo |
| 3 | Usuarios, roles y privilegios | `usuarios-roles-y-privilegios` | Nuevo |

</details>

<details>
<summary>Semestre 3 · Electiva Libre II · 1 de 1</summary>

| Unidad | OVA | Carpeta | Estado |
|---:|---|---|---|
| 1 | Fundamentos de diseño de interfaces | `fundamentos-de-diseno-de-interfaces-t1` | Nuevo |

</details>

<details>
<summary>Semestre 3 · estructuras de datos · 8 de 8</summary>

| Unidad | OVA | Carpeta | Estado |
|---:|---|---|---|
| 1 | Arreglos estáticos y dinámicos | `arreglos-estaticos-dinamicos` | Nuevo |
| 1 | Listas enlazadas simples, dobles y circulares | `listas-enlazadas` | Nuevo |
| 1 | Tipos abstractos de datos y su implementación en un lenguaje orientado a objetos | `tipos-abstractos-de-datos` | Nuevo |
| 2 | Colas, colas circulares y colas de prioridad | `colas` | Nuevo |
| 2 | Pilas: operaciones, implementación y aplicaciones | `pilas` | Nuevo |
| 2 | Recursividad: caso base, caso recursivo y pila de llamadas | `recursividad` | Nuevo |
| 2 | Tablas hash: funciones hash y manejo de colisiones | `tablas-hash` | Nuevo |
| 3 | Algoritmos de ordenamiento y búsqueda | `ordenamiento-busqueda` | Nuevo |

</details>

<details>
<summary>Semestre 3 · Inglés 2 · 12 de 12</summary>

| Unidad | OVA | Carpeta | Estado |
|---:|---|---|---|
| 1 | Narrating Past Experiences | `narrating-past-experiences` | Nuevo |
| 1 | Past Time Expressions and Sequencing Words | `past-time-expressions-sequencing` | Nuevo |
| 1 | Simple Past: Regular and Irregular Verbs | `simple-past-regular-irregular-verbs` | Nuevo |
| 1 | Technology Pioneers: Short Biographies | `technology-pioneers-biographies` | Nuevo |
| 2 | Comparatives and Superlatives | `comparatives-superlatives` | Nuevo |
| 2 | Hardware, Software and Devices Vocabulary | `hardware-software-devices-vocabulary` | Nuevo |
| 2 | Modal Verbs: Can, Could, Should | `modal-verbs-can-could-should` | Nuevo |
| 2 | Product Descriptions and Technical Reviews | `product-descriptions-technical-reviews` | Nuevo |
| 3 | Future: Will and Going To | `future-will-going-to` | Nuevo |
| 3 | Imperatives and Instructions in Technical Texts | `imperatives-technical-texts` | Nuevo |
| 3 | Skimming and Scanning Software Documentation | `skimming-scanning-documentation` | Nuevo |
| 3 | Writing a Short Project Plan | `writing-project-plan` | Nuevo |

</details>

<details>
<summary>Semestre 3 · metodologia de desarrollo de software · 12 de 12</summary>

| Unidad | OVA | Carpeta | Estado |
|---:|---|---|---|
| 1 | Criterios de selección de modelos y gestión de riesgos | `criterios-de-seleccion-de-modelos-y-gestion-de-riesgos` | Nuevo |
| 1 | Modelos en cascada, en V, incremental y en espiral | `modelos-en-cascada-en-v-incremental-y-en-espiral` | Nuevo |
| 1 | Proceso de software y sus actividades fundamentales | `proceso-de-software-y-sus-actividades-fundamentales` | Nuevo |
| 1 | Proceso Unificado (RUP) y modelos iterativos | `proceso-unificado-rup-y-modelos-iterativos` | Nuevo |
| 2 | Historias de usuario, criterios de aceptación y estimación | `historias-de-usuario-criterios-de-aceptacion-y-estimacion` | Nuevo |
| 2 | Kanban, métricas de flujo y herramientas de gestión de proyectos | `kanban-metricas-de-flujo-y-herramientas-de-gestion-de-proyectos` | Nuevo |
| 2 | Manifiesto ágil y sus principios | `manifiesto-agil-y-sus-principios` | Nuevo |
| 2 | Scrum: roles, eventos y artefactos | `scrum-roles-eventos-y-artefactos` | Nuevo |
| 3 | Control de versiones con Git: ramas, fusiones y solicitudes de cambio | `control-de-versiones-con-git-ramas-fusiones-y-solicitudes-de-cambio` | Nuevo |
| 3 | Cultura DevOps y entrega continua | `cultura-devops-y-entrega-continua` | Nuevo |
| 3 | Estándares y métricas de calidad del software (ISO/IEC 25010) | `estandares-y-metricas-de-calidad-del-software-iso-iec-25010` | Nuevo |
| 3 | Pruebas de software e integración continua | `pruebas-de-software-e-integracion-continua` | Nuevo |

</details>

<details>
<summary>Semestre 3 · metodologia de la investigacion · 12 de 12</summary>

| Unidad | OVA | Carpeta | Estado |
|---:|---|---|---|
| 1 | Ciencia, conocimiento e investigación tecnológica | `ciencia-conocimiento-e-investigacion-tecnologica` | Nuevo |
| 1 | Enfoques cuantitativo, cualitativo y mixto | `enfoques-cuantitativo-cualitativo-y-mixto` | Nuevo |
| 1 | Objetivos general y específicos, y justificación | `objetivos-y-justificacion` | Nuevo |
| 1 | Planteamiento del problema y pregunta de investigación | `planteamiento-del-problema-y-pregunta` | Nuevo |
| 2 | Búsqueda de información en bases de datos bibliográficas institucionales | `busqueda-en-bases-de-datos` | Nuevo |
| 2 | Ética, propiedad intelectual y uso responsable de la IA | `etica-propiedad-intelectual-e-ia` | Nuevo |
| 2 | Normas APA, gestores bibliográficos y prevención del plagio | `normas-apa-gestores-y-plagio` | Nuevo |
| 2 | Revisión sistemática de literatura y estado del arte | `revision-de-literatura-y-estado-del-arte` | Nuevo |
| 3 | Población, muestra y unidades de análisis | `poblacion-muestra-y-unidades-de-analisis` | Nuevo |
| 3 | Estructura de la propuesta, cronograma y presupuesto | `propuesta-cronograma-y-presupuesto` | Nuevo |
| 3 | Técnicas e instrumentos de recolección de información | `tecnicas-e-instrumentos-de-recoleccion` | Nuevo |
| 3 | Tipos y diseños de investigación | `tipos-y-disenos-de-investigacion` | Nuevo |

</details>

---

**264 de 339 OVAs en el formato nuevo (78 %).**
