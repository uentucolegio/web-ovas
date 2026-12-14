#!/usr/bin/env node
/**
 * Genera ESTADO-MIGRACION.md: cuántos OVAs ya están en el formato nuevo
 * (diapositivas por familias) y cuáles faltan, por programa, semestre y materia.
 *
 * Un OVA está en el formato nuevo si su index.html carga comun/motor.js, igual
 * que en el validador. De su ficha ova.json se toman el estado (listo o
 * borrador) y el origen (migrado o nuevo). La familia que le corresponde a cada
 * materia sale de .claude/skills/asistente-ova/referencia/familias.md.
 *
 * Uso local:   node scripts/generar-estado-migracion.mjs
 *              node scripts/generar-estado-migracion.mjs --check   → no escribe;
 *                                                  sale con código 1 si el
 *                                                  archivo está viejo
 * En CI:       lo ejecuta .github/workflows/listados.yml en cada push a main y
 *              publica el resultado en la rama `listados` si cambió. En main
 *              no se guarda: está en .gitignore.
 *
 * La salida es determinista: sin fechas ni nada que varíe entre ejecuciones,
 * para que CI solo commitee cuando de verdad cambió algo.
 */

import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { nombreMateria } from './materias.mjs';

const ROOT = process.cwd();
const SALIDA = join(ROOT, 'ESTADO-MIGRACION.md');
const FAMILIAS_MD = join(ROOT, '.claude', 'skills', 'asistente-ova', 'referencia', 'familias.md');
const PROGRAMAS = [['tecnico', 'Técnico'], ['tecnologo', 'Tecnólogo']];

// Cómo se muestra cada estado, en el orden en que se cuentan.
const ESTADOS = {
  migrado: 'Migrado',
  nuevo: 'Nuevo',
  borrador: 'En borrador',
  pendiente: 'Pendiente',
};

// --- Lectura ----------------------------------------------------------------

const leer = (ruta) => readFileSync(ruta, 'utf8').replace(/^﻿/, '');
const numero = (s) => Number((s.match(/\d+/) || [0])[0]);

/** Carpetas que son un OVA (tienen index.html), igual que en el validador. */
function encontrarOvas(dir, acc = []) {
  for (const name of readdirSync(dir).sort()) {
    if (name.startsWith('.')) continue;
    const full = join(dir, name);
    if (!statSync(full).isDirectory()) continue;
    if (existsSync(join(full, 'index.html'))) acc.push(full);
    else encontrarOvas(full, acc);
  }
  return acc;
}

/** Familia asignada a cada materia en familias.md: 'tecnico/2/backend' → 'laboratorio'. */
function familiasPorMateria() {
  const mapa = new Map();
  if (!existsSync(FAMILIAS_MD)) return mapa;
  let programa = null;
  for (const linea of leer(FAMILIAS_MD).split('\n')) {
    if (/^###\s+T[ée]cnico\b/i.test(linea)) programa = 'tecnico';
    else if (/^###\s+Tecn[óo]logo\b/i.test(linea)) programa = 'tecnologo';
    else if (/^#{1,3}\s/.test(linea)) programa = null;
    if (!programa) continue;
    const m = linea.match(/^\|\s*(\d+)\s*\|\s*`([^`]+)`\s*\|\s*([^|]+?)\s*\|/);
    if (m) mapa.set(`${programa}/${m[1]}/${m[2]}`, m[3]);
  }
  return mapa;
}

/** Título del OVA: el de su ficha o, si no tiene, el <title> sin «OVA:». */
function tituloDe(dir, ficha) {
  if (ficha && ficha.titulo) return String(ficha.titulo).trim();
  const m = /<title[^>]*>([\s\S]*?)<\/title>/i.exec(leer(join(dir, 'index.html')));
  return m ? m[1].replace(/\s+/g, ' ').trim().replace(/^\s*OVA\s*[:\-–]\s*/i, '').trim() : '';
}

/** Estado de un OVA: pendiente si sigue en el formato anterior. */
function estadoDe(dir) {
  const html = leer(join(dir, 'index.html'));
  if (!/comun\/motor\.js/.test(html)) return { estado: 'pendiente', ficha: null };
  let ficha = null;
  try { ficha = JSON.parse(leer(join(dir, 'ova.json'))); } catch { /* sin ficha válida */ }
  if (!ficha || ficha.estado !== 'listo') return { estado: 'borrador', ficha };
  const origen = ficha.origen && typeof ficha.origen === 'object' ? ficha.origen.tipo : ficha.origen;
  return { estado: origen === 'nuevo' ? 'nuevo' : 'migrado', ficha };
}

const familias = familiasPorMateria();
const ovas = [];
for (const [programa] of PROGRAMAS) {
  const base = join(ROOT, programa);
  if (!existsSync(base)) continue;
  for (const dir of encontrarOvas(base)) {
    const partes = relative(ROOT, dir).split(sep);
    if (partes.length !== 5) continue;            // fuera de la jerarquía estándar
    const [, semestre, materia, unidad, carpeta] = partes;
    const { estado, ficha } = estadoDe(dir);
    ovas.push({
      programa, semestre, materia, unidad, carpeta, estado,
      titulo: tituloDe(dir, ficha) || carpeta,
      familia: ficha && ficha.familia,
    });
  }
}

// --- Cálculos ---------------------------------------------------------------

/** Cuenta los OVAs de una lista por estado. «Hechos» = migrados + nuevos. */
function contar(lista) {
  const c = { total: lista.length, migrado: 0, nuevo: 0, borrador: 0, pendiente: 0 };
  for (const o of lista) c[o.estado]++;
  c.hechos = c.migrado + c.nuevo;
  return c;
}

const porcentaje = (c) => (c.total ? Math.round((c.hechos * 100) / c.total) : 0);

/** Barra de 10 casillas para ver el avance de un vistazo. */
function barra(c) {
  const llenas = c.total ? Math.round((c.hechos * 10) / c.total) : 0;
  return '▰'.repeat(llenas) + '▱'.repeat(10 - llenas);
}

const avance = (c) => `${barra(c)} ${porcentaje(c)} %`;

const porNumero = (a, b) => numero(a) - numero(b) || a.localeCompare(b);

// --- Armado del documento ---------------------------------------------------

const todos = contar(ovas);
const L = [
  '# Estado de la migración de los OVAs',
  '',
  'Avance de la migración de los OVAs al formato nuevo (diapositivas por familias).',
  'Un OVA cuenta como hecho cuando está en el formato nuevo y su ficha `ova.json` dice `"estado": "listo"`.',
  '',
  '> ⚙️ **Este archivo se genera solo.** Lo genera `scripts/generar-estado-migracion.mjs` en',
  '> cada push a `main` y se publica en la rama `listados`. No lo edites a mano: los',
  '> cambios se perderían en la siguiente actualización.',
  '',
  '| Estado | Qué significa |',
  '|---|---|',
  '| Migrado | Pasó del formato anterior al nuevo y está listo |',
  '| Nuevo | Se creó directamente en el formato nuevo y está listo |',
  '| En borrador | Ya está en el formato nuevo, pero su ficha todavía dice `borrador` |',
  '| Pendiente | Sigue en el formato anterior |',
  '',
  '## Resumen',
  '',
  '| Programa | OVAs | Migrados | Nuevos | En borrador | Pendientes | Avance |',
  '|---|---:|---:|---:|---:|---:|---|',
];

const fila = (nombre, c) =>
  `| ${nombre} | ${c.total} | ${c.migrado} | ${c.nuevo} | ${c.borrador} | ${c.pendiente} | ${avance(c)} |`;

for (const [prog, etiqueta] of PROGRAMAS) {
  const lista = ovas.filter((o) => o.programa === prog);
  if (lista.length) L.push(fila(etiqueta, contar(lista)));
}
L.push(fila('**Total**', todos), '');

// Avance por materia: una tabla por programa.
L.push('## Avance por materia', '');
for (const [prog, etiqueta] of PROGRAMAS) {
  const lista = ovas.filter((o) => o.programa === prog);
  if (!lista.length) continue;
  L.push(`### ${etiqueta}`, '', '| Semestre | Materia | Familia | OVAs | Hechos | En borrador | Pendientes | Avance |',
    '|---:|---|---|---:|---:|---:|---:|---|');
  for (const sem of [...new Set(lista.map((o) => o.semestre))].sort(porNumero)) {
    const materias = [...new Set(lista.filter((o) => o.semestre === sem).map((o) => o.materia))]
      .map((slug) => ({ slug, nombre: nombreMateria(prog, sem, slug) }))
      .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
    for (const { slug, nombre } of materias) {
      const c = contar(lista.filter((o) => o.semestre === sem && o.materia === slug));
      const familia = familias.get(`${prog}/${numero(sem)}/${slug}`) || 'sin asignar';
      L.push(`| ${numero(sem)} | ${nombre} | ${familia} | ${c.total} | ${c.hechos} | ${c.borrador} | ${c.pendiente} | ${avance(c)} |`);
    }
  }
  L.push('');
}

// Detalle: cada materia plegada, con el estado de cada OVA por unidad.
L.push('## Detalle por OVA', '', 'Abre una materia para ver el estado de cada OVA.', '');
for (const [prog, etiqueta] of PROGRAMAS) {
  const lista = ovas.filter((o) => o.programa === prog);
  if (!lista.length) continue;
  L.push(`### ${etiqueta}`, '');
  for (const sem of [...new Set(lista.map((o) => o.semestre))].sort(porNumero)) {
    const materias = [...new Set(lista.filter((o) => o.semestre === sem).map((o) => o.materia))]
      .map((slug) => ({ slug, nombre: nombreMateria(prog, sem, slug) }))
      .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
    for (const { slug, nombre } of materias) {
      const deMateria = lista.filter((o) => o.semestre === sem && o.materia === slug);
      const c = contar(deMateria);
      L.push('<details>', `<summary>Semestre ${numero(sem)} · ${nombre} · ${c.hechos} de ${c.total}</summary>`, '');
      L.push('| Unidad | OVA | Carpeta | Estado |', '|---:|---|---|---|');
      for (const uni of [...new Set(deMateria.map((o) => o.unidad))].sort(porNumero)) {
        const deUnidad = deMateria.filter((o) => o.unidad === uni)
          .sort((a, b) => a.carpeta.localeCompare(b.carpeta, 'es'));
        for (const o of deUnidad) {
          const titulo = o.titulo.replace(/\|/g, '\\|');
          L.push(`| ${numero(uni)} | ${titulo} | \`${o.carpeta}\` | ${ESTADOS[o.estado]} |`);
        }
      }
      L.push('', '</details>', '');
    }
  }
}

L.push('---', '', `**${todos.hechos} de ${todos.total} OVAs en el formato nuevo (${porcentaje(todos)} %).**`, '');
const contenido = L.join('\n');

// --- Salida -----------------------------------------------------------------
const modoCheck = process.argv.includes('--check');
const anterior = existsSync(SALIDA) ? readFileSync(SALIDA, 'utf8') : null;

// Saltos de línea normalizados: en Windows, con core.autocrlf=true, el archivo
// llega con CRLF y aquí se escribe con LF (ver generar-enlaces.mjs).
const sinCR = (t) => (t === null ? null : t.replace(/\r\n/g, '\n'));

if (sinCR(anterior) === contenido) {
  console.log(`✅ ESTADO-MIGRACION.md ya está al día (${todos.hechos} de ${todos.total} OVAs en el formato nuevo).`);
  process.exit(0);
}

if (modoCheck) {
  console.error('🚫 ESTADO-MIGRACION.md está desactualizado.');
  console.error('   Ejecuta: node scripts/generar-estado-migracion.mjs');
  process.exit(1);
}

writeFileSync(SALIDA, contenido, 'utf8');
console.log(`✏️  ESTADO-MIGRACION.md actualizado: ${todos.hechos} de ${todos.total} OVAs en el formato nuevo.`);
