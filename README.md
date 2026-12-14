# Listados de los OVAs

Esta rama la escribe solo el flujo `.github/workflows/listados.yml` cada vez
que entra un cambio a `main`. **No la edites ni la fusiones con `main`.**

- [`ENLACES-OVAS.md`](ENLACES-OVAS.md): el enlace público de cada OVA.
- [`ESTADO-MIGRACION.md`](ESTADO-MIGRACION.md): cuántos OVAs ya están en el formato nuevo y cuáles faltan.

Los genera `scripts/generar-enlaces.mjs` y `scripts/generar-estado-migracion.mjs`, en `main`.
