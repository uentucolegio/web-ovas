#!/usr/bin/env bash
# Publica ENLACES-OVAS.md y ESTADO-MIGRACION.md en la rama `listados`.
#
# Lo ejecuta .github/workflows/listados.yml después de generar los dos
# archivos. La rama solo guarda estos listados y un README; si no existe, la
# crea desde cero. Solo hace commit cuando algún listado cambió.
#
# Variables opcionales:
#   ORIGEN   commit de main del que salen los listados (va en el mensaje)
#   REMOTO   remoto al que se sube (por defecto, origin)

set -euo pipefail

RAMA=listados
REMOTO="${REMOTO:-origin}"
ARCHIVOS=(ENLACES-OVAS.md ESTADO-MIGRACION.md)
REPO="$(pwd)"
DESTINO="$(mktemp -d)"

for f in "${ARCHIVOS[@]}"; do
  [ -f "$f" ] || { echo "🚫 Falta $f: genera los listados antes de publicar."; exit 1; }
done

# Copia de trabajo aparte para no tocar la de main.
if git ls-remote --exit-code --heads "$REMOTO" "$RAMA" >/dev/null 2>&1; then
  git fetch --quiet --depth 1 "$REMOTO" "$RAMA"
  git worktree add --quiet --detach "$DESTINO" FETCH_HEAD
  cd "$DESTINO"
else
  echo "La rama $RAMA no existe todavía: se crea vacía."
  git worktree add --quiet --detach "$DESTINO"
  cd "$DESTINO"
  git checkout --quiet --orphan "$RAMA"
  git rm -rfq .
fi

for f in "${ARCHIVOS[@]}"; do cp "$REPO/$f" .; done

cat > README.md <<'EOF'
# Listados de los OVAs

Esta rama la escribe solo el flujo `.github/workflows/listados.yml` cada vez
que entra un cambio a `main`. **No la edites ni la fusiones con `main`.**

- [`ENLACES-OVAS.md`](ENLACES-OVAS.md): el enlace público de cada OVA.
- [`ESTADO-MIGRACION.md`](ESTADO-MIGRACION.md): cuántos OVAs ya están en el formato nuevo y cuáles faltan.

Los genera `scripts/generar-enlaces.mjs` y `scripts/generar-estado-migracion.mjs`, en `main`.
EOF

git add -A
if git diff --cached --quiet; then
  echo "✅ Sin cambios: los listados ya estaban al día."
else
  git -c user.name="github-actions[bot]" \
      -c user.email="41898282+github-actions[bot]@users.noreply.github.com" \
      commit --quiet -m "Actualiza los listados de los OVAs" \
      -m "Generados desde main ${ORIGEN:-$(git -C "$REPO" rev-parse HEAD)}."
  git push --quiet "$REMOTO" "HEAD:refs/heads/$RAMA"
  echo "✏️  Listados publicados en la rama $RAMA."
fi

cd "$REPO"
git worktree remove --force "$DESTINO"
