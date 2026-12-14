# 📚 Repositorio institucional de OVAs

Objetos Virtuales de Aprendizaje (OVAs) interactivos de los programas de formación **Técnico** y **Tecnólogo**. Cada OVA es una página web autónoma (HTML + Tailwind local + JavaScript) con contenido, gamificación y evaluación.

---

## 📁 Estructura

Los OVAs se organizan en una jerarquía fija de 5 niveles:

```
<repo>/
├── tecnico/                                  ← programa
│   └── semestre-3/                           ← semestre
│       └── servicios-computacion-nube/       ← materia
│           └── unidad-1/                      ← unidad
│               └── que-es-la-nube/            ← un OVA
│                   ├── index.html
│                   ├── tailwind.css
│                   └── img/
├── tecnologo/
├── comun/               ← formato de diapositivas: motor, estilos de familia, íconos y librerías
├── _plantillas/         ← formato de diapositivas: una plantilla por familia
├── piloto/              ← los cinco pilotos del formato de diapositivas
├── _template/            ← plantilla del formato anterior
├── ENLACES-OVAS.md      ← enlace público de cada OVA (la versión al día está en la rama listados)
├── MIGRAR.md            ← cómo migrar o crear OVAs en el formato de diapositivas
├── AGENTS.md            ← instrucciones para agentes de IA (Codex y otros)
├── .claude/skills/asistente-ova/  ← el Asistente OVA: migra, crea y revisa OVAs (Claude Code: /asistente-ova)
├── .agents/skills/asistente-ova/  ← la entrada del Asistente OVA en Codex ($asistente-ova)
├── context.md           ← reglas detalladas para el agente de IA (formato anterior)
├── CONTRIBUTING.md      ← cómo agregar un OVA (reglas obligatorias)
├── scripts/
│   ├── validar-ova.mjs      ← validador automático de reglas (los dos formatos)
│   ├── revisar-ova.mjs      ← revisión visual en computador y celular (formato nuevo)
│   ├── reducir-imagenes.mjs ← reduce a WebP las imágenes de más de 500 KB (formato nuevo)
│   ├── chrome.mjs           ← lo que comparten los dos scripts anteriores para usar Chrome
│   ├── servir.mjs           ← servidor local para ver los OVAs mientras se trabaja
│   ├── generar-enlaces.mjs  ← genera ENLACES-OVAS.md
│   ├── generar-estado-migracion.mjs ← genera ESTADO-MIGRACION.md
│   ├── materias.mjs         ← nombre visible de cada materia (lo usan los dos anteriores)
│   └── publicar-listados.sh ← publica los dos listados en la rama listados (lo usa GitHub)
└── .github/             ← validación en cada PR + plantilla de PR + CODEOWNERS
```

---

## 🔗 Ver los OVAs publicados

Todos los OVAs están publicados en <https://uentucolegio.github.io/web-ovas/>.

Dos listados se actualizan **solos** en la rama [`listados`](https://github.com/uentucolegio/web-ovas/tree/listados):

- **[`ENLACES-OVAS.md`](https://github.com/uentucolegio/web-ovas/blob/listados/ENLACES-OVAS.md)**: el enlace directo de cada OVA, organizado por programa, semestre, curso y unidad. Es el archivo para compartir con docentes y estudiantes.
- **[`ESTADO-MIGRACION.md`](https://github.com/uentucolegio/web-ovas/blob/listados/ESTADO-MIGRACION.md)**: cuántos OVAs ya están en el formato de diapositivas y cuáles faltan, por programa y materia.

> ⚙️ Cada vez que entra un cambio a `main`, el workflow [`listados.yml`](.github/workflows/listados.yml) genera los dos archivos y los publica en esa rama. Van en una rama aparte porque `main` está protegida y solo acepta cambios por Pull Request. **No los edites a mano.**
>
> Para generarlos en tu equipo: `node scripts/generar-enlaces.mjs` y `node scripts/generar-estado-migracion.mjs`

---

## ➕ ¿Quieres agregar un OVA?

> 🆕 **Los OVAs se están migrando al formato de diapositivas por familias.** Para migrar uno o crear uno nuevo en ese formato, sigue **[`MIGRAR.md`](MIGRAR.md)**: lo hace un agente de IA con la skill del repositorio, y tú apruebas el guion y revisas el resultado.

Para el formato anterior, lee **[`CONTRIBUTING.md`](CONTRIBUTING.md)**. En resumen:

1. Copia `_template/` a la ruta correcta (`programa/semestre-N/materia/unidad-N/ova/`).
2. Escribe el contenido y hornea el Tailwind local del OVA.
3. Valida en tu equipo: `node scripts/validar-ova.mjs`.
4. Abre un **Pull Request**. El validador automático y la revisión de un responsable son **obligatorios** para fusionar.

> Las reglas no son opcionales: un OVA que no las cumpla **no se puede fusionar**.

---

## 🔒 ¿Por qué las reglas se cumplen "sí o sí"?

1. **Protección de rama**: nadie hace push directo a `main`; todo entra por Pull Request.
2. **Validación automática** ([GitHub Actions](.github/workflows/validar.yml)): cada PR ejecuta `validar-ova.mjs`. Si un OVA no cumple, el check falla y el PR queda bloqueado.
3. **Revisión obligatoria** ([CODEOWNERS](.github/CODEOWNERS)): un responsable debe aprobar antes de fusionar.

---

## 👥 Créditos

**Centro de Innovación en TIC para el apoyo de la Docencia — CINTIA**
Universidad de Córdoba
