#!/usr/bin/env bash
# =============================================================================
# crear-pr.sh — Crea el Pull Request de un OVA con `gh`
#
# El cuerpo del PR es solo la lista de verificación de la plantilla del repo,
# con las casillas que aplican marcadas. Sin texto adicional.
#
# Uso:
#   scripts/crear-pr.sh "<título>" [migracion|nuevo]
#
#   migracion (defecto): desmarca las casillas del formato anterior
#   nuevo:               las marca (el OVA conserva index.html + tailwind.css)
#
# Ejemplo:
#   scripts/crear-pr.sh "Migra los 12 OVAs de base-de-datos-1 (familia Laboratorio)"
#
# Requiere: gh autenticado y la rama ya subida a origin.
# =============================================================================
set -euo pipefail

TITULO="${1:?Falta el título del PR}"
TIPO="${2:-migracion}"
BASE="${3:-main}"

if [ "$TIPO" = "nuevo" ]; then FA="X"; else FA=" "; fi

CUERPO=$(mktemp)
cat > "$CUERPO" <<EOF
## Lista de verificación (obligatoria)

- [ X ] El OVA está en la ruta correcta: \`programa/semestre-N/materia/unidad-N/ova/\` (slugs en minúsculas-con-guiones). Al migrar, la ruta no cambió.
- [ X ] Incluye las **7 secciones**: Introducción, Objetivos, Contenido, Actividades, Evaluación, Recursos, Bibliografía.
- [ X ] Mantiene el **footer de créditos de CINTIA** y el **plugin de accesibilidad** (\`elens.js\`).
- [ X ] Los QR de recursos son **imágenes locales** en \`img/\` (no QR dinámicos por URL).
- [ X ] Ejecuté \`node scripts/validar-ova.mjs\` en local y pasó sin errores.

**Formato de diapositivas**

- [ X ] Ejecuté \`node scripts/revisar-ova.mjs <ruta>\` sin errores y miré las capturas en computador y en celular.
- [ X ] Jugué el OVA completo: descubrimientos, misiones y evaluación hasta el final.
- [ X ] Los objetivos, las actividades, los recursos y la bibliografía son los de la guía de aprendizaje.
- [ X ] No cambié nada en \`comun/\` (o lo explico abajo: solo \`comun/iconos.js\` regenerado).

**Formato anterior**

- [ $FA ] La carpeta del OVA tiene \`index.html\`, su propio \`tailwind.css\` horneado e \`img/logo.webp\`.
- [ $FA ] Usa **Tailwind local** (\`<link rel="stylesheet" href="tailwind.css">\`) y **NO** el CDN \`cdn.tailwindcss.com\`.

## Confirmo

- [ X ] Leí y cumplí las reglas de \`CONTRIBUTING.md\` y \`context.md\` (o \`MIGRAR.md\` en el formato de diapositivas).
EOF

echo "── Vista previa del PR ──────────────────────────────────────────"
echo "Título: $TITULO"
echo
cat "$CUERPO"
echo "─────────────────────────────────────────────────────────────────"
read -r -p "¿Crear el PR contra '$BASE'? [s/N] " ok
[ "$ok" = "s" ] || [ "$ok" = "S" ] || { echo "Cancelado."; rm -f "$CUERPO"; exit 0; }

gh pr create --title "$TITULO" --body-file "$CUERPO" --base "$BASE"
rm -f "$CUERPO"
